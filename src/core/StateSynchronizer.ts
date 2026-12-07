import { ComponentNode } from "../nodes/ComponentNode.ts";

export interface PropBindings<
    TPropKey extends Record<string, unknown>,
    TBinder extends Record<string, unknown>
> {
    props: TPropKey,
    propKey: keyof TPropKey,
    binder: TBinder,
    binderKey: keyof TBinder,
    component?: ComponentNode<any>
}

export class StateSynchronizer {
    private static isRunning = false;

    private static bindings: PropBindings<any, any>[] = [];
    private static internalIndexCache: number[] = [];

    private static syncAll() {
        const internalIndexCache = this.internalIndexCache;
        internalIndexCache.length = 0;

        const bindings = this.bindings;
        const bindingsLength = bindings.length;

        for (let i = 0; i < bindingsLength; i++) {
            const binding = bindings[i];

            const props = binding.props;
            const propKey = binding.propKey;
            const binder = binding.binder;
            const binderKey = binding.binderKey;

            if (binder[binderKey] !== props[propKey]) {
                props[propKey] = binder[binderKey];
                internalIndexCache.push(i);
            }
        }

        const internalIndexCacheLength = internalIndexCache.length;
        for (let i = 0; i < internalIndexCacheLength; i++) {
            const index = internalIndexCache[i];
            const binding = this.bindings[index];

            if (binding && binding.component)
                binding.component.render();
        }

        window.requestAnimationFrame(() => this.syncAll());
    }

    static addBinding(component: ComponentNode<any>, propKey: any, binder: any, binderKey: any) {
        this.bindings.push({ component, propKey, binder, binderKey, props: component._getProps() });

        if (!this.isRunning) {
            this.isRunning = true;
            window.requestAnimationFrame(() => this.syncAll());
        }
    }
}