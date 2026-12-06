type ComponentTagType = keyof HTMLElementTagNameMap | "fragment";

interface PropBindings<
    TPropKey extends Record<string, unknown>,
    TBinder extends Record<string, unknown>
> {
    propKey: TPropKey,
    binder: TBinder,
    binderKey: keyof TBinder
}

interface ComponentOptions {
    sync: "manual" | "automatic";
}

export class Component<TProps extends Record<string, unknown> = Record<string, unknown>> {
    static create(tag?: ComponentTagType): Component<Record<string, never>>;
    static create<T extends Record<string, unknown>>(tag: ComponentTagType, props: T): Component<T>;
    static create<T extends Record<string, unknown>>(tag: ComponentTagType = "div", props?: T): Component<T> {
        return new Component(tag, (props ?? {}) as T);
    }

    private node: Element | DocumentFragment;
    private bindings: PropBindings<TProps, any>[] = [];
    private options: ComponentOptions = { sync: "automatic" };

    private constructor(tag: ComponentTagType, props: TProps) {
        this.node = tag === "fragment" ? document.createDocumentFragment() : document.createElement(tag);
    }

    setOptions(options: ComponentOptions, propertyCopy = false) {
        if (propertyCopy) {
            for (const rawKey in options) {
                const key = rawKey as keyof ComponentOptions;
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