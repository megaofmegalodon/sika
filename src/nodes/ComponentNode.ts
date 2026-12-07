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

    private children: ComponentNode[] = [];
    private renderCallback: NodeRenderCallback<TProps> | undefined;
    private lastRendered = 0;

    constructor(private tag: ComponentTagType, private props: TProps) {
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
    }

    _getProps() {
        return this.props;
    }

    setClass(className: string) {
        if (this.tag === "fragment") {
            throw new Error("");
        }

        (this.node as Element).className = className;
        return this;
    }

    addClass(...classNames: string[]) {
        if (this.tag === "fragment") {
            throw new Error("");
        }

        (this.node as Element).classList.add(...classNames);
        return this;
    }

    removeClass(...classNames: string[]) {
        if (this.tag === "fragment") {
            throw new Error("");
        }

        (this.node as Element).classList.remove(...classNames);
        return this;
    }

    addNode(node: ComponentNode) {
        this.children.push(node);
        this.node.appendChild(node.getNode());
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

    render() {
        if (performance.now() - this.lastRendered < 1)
            return;

        const children = this.children;
        const childrenLength = children.length;

        for (let i = 0; i < childrenLength; i++) {
            children[i].render();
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
            StateSynchronizer.addBinding(this, propKey, binder, binderKey);
        } else {
            this.bindings.push({ propKey, binder, binderKey, props: this.props });
        }

        return this;
    }

    sync() {
        if (this.options.sync === "automatic")
            throw new Error("");

        const bindings = this.bindings;
        const bindingsLength = bindings.length;
        let stateChanged = false;

        for (let i = 0; i < bindingsLength; i++) {
            const binding = bindings[i];

            const props = binding.props;
            const propKey = binding.propKey;
            const binder = binding.binder;
            const binderKey = binding.binderKey;

            if (binder[binderKey] !== props[propKey]) {
                props[propKey] = binder[binderKey];
                stateChanged = true;
            }
        }

        if (stateChanged)
            this.render();
    }
}