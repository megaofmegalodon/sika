import { ComponentTagType } from "./Component.ts";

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

export class ComponentNode<TProps extends Record<string, unknown> = Record<string, unknown>> {
    private node: Element | DocumentFragment;
    private bindings: PropBindings<TProps, any>[] = [];
    private options: ComponentNodeOptions = { sync: "automatic" };

    constructor(tag: ComponentTagType, props: TProps) {
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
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

    render() { }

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