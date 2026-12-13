import { ComponentTagType } from "../core/Component.ts";
import { Reference } from "../core/createRef.ts";
import { PropBindings, StateSynchronizer } from "../core/StateSynchronizer.ts";

interface ComponentNodeOptions {
    sync: "manual" | "automatic";
}

type NodeRenderCallback<T extends Record<string, unknown>> = (self: ComponentNode<T>, props: T) => void;
type ComponentDOMNode = Element | DocumentFragment;

export class ComponentNode<TProps extends Record<string, unknown> = Record<string, unknown>> {
    private node: ComponentDOMNode;
    private keyBindings: PropBindings<TProps, any>[] = [];
    private options: ComponentNodeOptions = { sync: "automatic" };

    private static nodeMap = new WeakMap<ComponentDOMNode, ComponentNode<any>>();
    private _invalidBindings: number[] = [];
    private initialProps: TProps;

    private children: (ComponentNode | null)[] = [];
    private renderCallback: NodeRenderCallback<TProps> | undefined;
    private lastRendered = 0;
    private refBindings: WeakRef<Reference<any>>[] = [];
    private refBindingsSet: WeakSet<Reference<any>> = new WeakSet();
    private listeners: Record<string, Set<EventListenerOrEventListenerObject>> = {};
    _clearBeforeIndex = 0;

    constructor(private tag: ComponentTagType, private props: TProps) {
        this.initialProps = structuredClone(props);
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
        ComponentNode.nodeMap.set(this.node, this);
    }

    removeAllChildren() {
        this._clearBeforeIndex = this.children.length;
        return this;
    }

    _getProps() {
        return this.props;
    }

    setClass(className: string) {
        if (this.tag === "fragment")
            throw new Error("");

        (this.node as Element).className = className;
        return this;
    }

    addClass(...classNames: string[]) {
        if (this.tag === "fragment")
            throw new Error("");

        (this.node as Element).classList.add(...classNames);
        return this;
    }

    removeClass(...classNames: string[]) {
        if (this.tag === "fragment")
            throw new Error("");

        (this.node as Element).classList.remove(...classNames);
        return this;
    }

    addNode(node: ComponentNode) {
        this.children.push(node);
        this.node.appendChild(node.getNode());
        return this;
    }

    onEvent(type: keyof HTMLElementEventMap, listener: EventListenerOrEventListenerObject) {
        if (!this.listeners[type]) this.listeners[type] = new Set();
        this.listeners[type].add(listener);

        this.node.addEventListener(type, listener);
        return this;
    }

    removeEvent(type: keyof HTMLElementEventMap, listener: EventListenerOrEventListenerObject) {
        if (this.listeners[type])
            this.listeners[type].delete(listener);

        this.node.removeEventListener(type, listener);
        return this;
    }

    getNode(): Readonly<Element | DocumentFragment> {
        return this.node;
    }

    setTextContent(text: string) {
        this.node.textContent = text;
        return this;
    }

    setOptions(options: ComponentNodeOptions, propertyCopy = false) {
        if (propertyCopy) {
            for (const rawKey in options) {
                const key = rawKey as keyof ComponentNodeOptions;
                this.options[key] = options[key];
            }

            return this;
        }

        this.options = options;
        return this;
    }

    _timeSinceLastRender() {
        return performance.now() - this.lastRendered;
    }

    private removeFromDOM() {
        if (this.tag === "fragment") {
            const children = this.children;
            const childrenLength = children.length;

            for (let i = 0; i < childrenLength; i++) {
                const child = children[i];
                if (child) child.removeFromDOM();
            }

            return;
        }

        const parentNode = this.node.parentNode;
        if (parentNode) parentNode.removeChild(this.node);
    }

    render() {
        if (this.renderCallback)
            this.renderCallback(this, this.props);

        const children = this.children;
        const childrenLength = children.length;
        this.lastRendered = performance.now();
        let writeIndex = 0;

        for (let i = 0; i < childrenLength; i++) {
            const child = children[i];
            if (!child) continue;

            if (i < this._clearBeforeIndex) {
                child.removeFromDOM();
                continue;
            }

            child.render();
            children[writeIndex++] = child;
        }

        for (let i = writeIndex; i < childrenLength; i++) children[i] = null;
        children.length = writeIndex;
        this._clearBeforeIndex = 0;
    }

    _propsModified = false;

    setProp<T extends keyof TProps>(key: T, value: TProps[T]) {
        this.props[key] = value;
        this._propsModified = true;
        return this;
    }

    onRender(cb: NodeRenderCallback<TProps>) {
        this.renderCallback = cb;
        return this;
    }

    keyBind<
        TPropKey extends keyof TProps,
        TBinder extends Record<string, unknown>,
        TBinderKey extends keyof TBinder
    >(propKey: TPropKey, binder: TBinder, binderKey: TBinderKey) {
        if (this.options.sync === "automatic") {
            StateSynchronizer._addBinding(this, propKey, binder, binderKey);
        } else {
            this.keyBindings.push({ propKey, binder: new WeakRef(binder), binderKey, props: this.props });
        }

        return this;
    }

    refBind<T>(ref: Reference<T>) {
        if (this.refBindingsSet.has(ref)) return this;

        const bindingIndex = this.refBindings.length;
        this.refBindingsSet.add(ref);
        this.refBindings.push(new WeakRef(ref));

        ref._listen({
            ping: () => this.render(),

            unlisten: () => {
                const elem = this.refBindings[bindingIndex];
                const last = this.refBindings.pop();

                if (elem && last && last !== elem) {
                    this.refBindings[bindingIndex] = last;
                }

                this.refBindingsSet.delete(ref);
            }
        });

        return this;
    }

    clone() {
        const newComponent = new ComponentNode<TProps>(this.tag, structuredClone(this.initialProps));
        newComponent.setOptions(this.options, true);
        newComponent.renderCallback = this.renderCallback;

        const refBindings = this.refBindings;
        const refBindingsLength = refBindings.length;

        for (let i = 0; i < refBindingsLength; i++) {
            const refBinding = refBindings[i].deref();
            if (!refBinding) continue;
            newComponent.refBind(refBinding);
        }

        const keyBindings = this.keyBindings;
        const keyBindingsLength = keyBindings.length;

        for (let i = 0; i < keyBindingsLength; i++) {
            const keyBinding = keyBindings[i];
            const binder = keyBinding.binder.deref();
            if (!binder) continue;

            newComponent.keyBind(keyBinding.propKey, binder, keyBinding.binderKey);
        }

        const automaticKeyBindings = StateSynchronizer._keyBindings;
        const automaticKeyBindingsLength = automaticKeyBindings.length;

        for (let i = 0; i < automaticKeyBindingsLength; i++) {
            const keyBinding = automaticKeyBindings[i];
            const binder = keyBinding.binder.deref();
            const component = keyBinding.component?.deref();

            if (!binder || !component) continue;
            if (component !== this) continue;

            StateSynchronizer._addBinding(newComponent, keyBinding.propKey, binder, keyBinding.binderKey);
        }

        const allListeners = this.listeners;
        for (const type in allListeners) {
            const listeners = allListeners[type];

            for (const listener of listeners) {
                newComponent.onEvent(type as keyof HTMLElementEventMap, listener);
            }
        }

        const children = this.children;
        const childrenLength = children.length;

        for (let i = 0; i < childrenLength; i++) {
            const child = children[i];
            if (child) newComponent.addNode(child.clone());
        }

        return newComponent;
    }

    sync() {
        if (this.options.sync === "automatic")
            throw new Error("");

        const keyBindings = this.keyBindings;
        const keyBindingsLength = keyBindings.length;
        const invalidBindings = this._invalidBindings;
        invalidBindings.length = 0;

        let stateChanged = this._clearBeforeIndex > 0 || this._propsModified;

        for (let i = 0; i < keyBindingsLength; i++) {
            const binding = keyBindings[i];
            const binder = binding.binder.deref();

            if (binder === undefined) {
                invalidBindings.push(i);
                continue;
            }

            const propKey = binding.propKey;
            const binderKey = binding.binderKey;
            const props = binding.props;

            if (binder[binderKey] !== props[propKey]) {
                props[propKey] = binder[binderKey];
                stateChanged = true;
            }
        }

        const invalidBindingsLength = invalidBindings.length;
        for (let i = invalidBindingsLength - 1; i >= 0; i--) {
            const removeIndex = invalidBindings[i];
            const lastIndex = this.keyBindings.length - 1;

            if (removeIndex === lastIndex) {
                this.keyBindings.pop();
                continue;
            }

            const lastElement = this.keyBindings.pop()!;
            this.keyBindings[removeIndex] = lastElement;
        }

        if (stateChanged)
            this.render();
    }
}