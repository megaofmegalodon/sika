import { ComponentTagType } from "../core/Component.ts";

interface PropBindings<
    TPropKey extends Record<string, unknown>,
    TBinder extends Record<string, unknown>
> {
    propKey: TPropKey,
    binder: TBinder,
    binderKey: keyof TBinder
}

interface ComponentNodeOptions {
    sync: "manual" | "automatic";
}

type NodeRenderCallback<T extends Record<string, unknown>> = (self: ComponentNode<T>, props: T) => void;

export class ComponentNode<TProps extends Record<string, unknown> = Record<string, unknown>> {
    private node: Element | DocumentFragment;
    private bindings: PropBindings<TProps, any>[] = [];
    private options: ComponentNodeOptions = { sync: "automatic" };

    private children: ComponentNode[] = [];
    private renderCallback: NodeRenderCallback<TProps> | undefined;;

    constructor(private tag: ComponentTagType, private props: TProps) {
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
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
        return this;
    }

    private syncBinding() { }

    sync() { }
}