import { ComponentTagType } from "../core/Component.ts";
import { PropBindings, StateSynchronizer } from "../core/StateSynchronizer.ts";

interface ComponentNodeOptions {
    sync: "manual" | "automatic";
}

type NodeRenderCallback<T extends Record<string, unknown>> = (self: ComponentNode<T>, props: T) => void;

export class ComponentNode<TProps extends Record<string, unknown> = Record<string, unknown>> {
    private node: Element | DocumentFragment;
    private bindings: PropBindings<TProps, any>[] = [];
    private options: ComponentNodeOptions = { sync: "automatic" };

    private static nodeMap = new WeakMap<Element | DocumentFragment, ComponentNode<any>>();
    private _invalidBindings: number[] = [];

    private children: (ComponentNode | null)[] = [];
    private markedRemoval = false;
    private renderCallback: NodeRenderCallback<TProps> | undefined;
    private lastRendered = 0;

    constructor(private tag: ComponentTagType, private props: TProps) {
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
        ComponentNode.nodeMap.set(this.node, this);
    }

    removeAllChildren() {
        const children = this.children;
        const childrenLength = children.length;

        for (let i = 0; i < childrenLength; i++) {
            const child = children[i];
            if (child) child.markedRemoval = true;
        }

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

    onEvent(type: keyof HTMLElementEventMap, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) {
        this.node.addEventListener(type, listener, options);
        return this;
    }

    removeEvent(type: keyof HTMLElementEventMap, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) {
        this.node.removeEventListener(type, listener, options);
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

    render() {
        const children = this.children;
        const childrenLength = children.length;
        let writeIndex = 0;

        for (let i = 0; i < childrenLength; i++) {
            const child = children[i];
            if (!child) continue;

            if (child.markedRemoval) {
                child.markedRemoval = false;
                const domNode = child.getNode();
                if (domNode.parentNode === this.node) this.node.removeChild(domNode);
                continue;
            }

            child.render();
            children[writeIndex++] = child;
        }

        children.length = writeIndex;
        for (let i = writeIndex; i < childrenLength; i++) {
            children[i] = null;
        }

        if (this.renderCallback)
            this.renderCallback(this, this.props);
    }

    onRender(cb: NodeRenderCallback<TProps>) {
        this.renderCallback = cb;
        return this;
    }

    bindProp<
        TPropKey extends keyof TProps,
        TBinder extends Record<string, unknown>,
        TBinderKey extends keyof TBinder
    >(propKey: TPropKey, binder: TBinder, binderKey: TBinderKey) {
        if (this.options.sync === "automatic") {
            StateSynchronizer._addBinding(this, propKey, binder, binderKey);
        } else {
            this.bindings.push({ propKey, binder: new WeakRef(binder), binderKey, props: this.props });
        }

        return this;
    }

    sync() {
        if (this.options.sync === "automatic")
            throw new Error("");

        const bindings = this.bindings;
        const bindingsLength = bindings.length;
        const invalidBindings = this._invalidBindings;
        invalidBindings.length = 0;

        let stateChanged = false;

        for (let i = 0; i < bindingsLength; i++) {
            const binding = bindings[i];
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
            const lastIndex = this.bindings.length - 1;

            if (removeIndex === lastIndex) {
                this.bindings.pop();
                continue;
            }

            const lastElement = this.bindings.pop()!;
            this.bindings[removeIndex] = lastElement;
        }

        if (stateChanged)
            this.render();
    }
}