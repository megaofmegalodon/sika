import { ComponentNode } from "../nodes/ComponentNode.ts";

export interface PropBindings<
    TPropKey extends Record<string, unknown>,
    TBinder extends Record<string, unknown>
> {
    props: TPropKey,
    propKey: keyof TPropKey,
    binder: WeakRef<TBinder>,
    binderKey: keyof TBinder,
    component?: WeakRef<ComponentNode<any>>
}

export class StateSynchronizer {
    private static isRunning = false;

    private static bindings: PropBindings<any, any>[] = [];
    private static internalIndexCache: number[] = [];
    private static invalidBindings: number[] = [];

    private static syncAll() {
        const internalIndexCache = this.internalIndexCache;
        internalIndexCache.length = 0;

        const invalidBindings = this.invalidBindings;
        invalidBindings.length = 0;

        const bindings = this.bindings;
        const bindingsLength = bindings.length;

        if (bindingsLength === 0) {
            this.isRunning = false;
            return;
        }

        for (let i = 0; i < bindingsLength; i++) {
            const binding = bindings[i];

            const binder = binding.binder.deref();
            const hasDereferencedComp = binding.component && !binding.component.deref();

            if (hasDereferencedComp || binder === undefined) {
                invalidBindings.push(i);
                continue;
            }

            const propKey = binding.propKey;
            const binderKey = binding.binderKey;
            const props = binding.props;

            if (binder[binderKey] !== props[propKey]) {
                props[propKey] = binder[binderKey];
                internalIndexCache.push(i);
            }
        }

        const internalIndexCacheLength = internalIndexCache.length;
        for (let i = 0; i < internalIndexCacheLength; i++) {
            const index = internalIndexCache[i];
            const binding = this.bindings[index];

            if (binding && binding.component) {
                const derefComp = binding.component.deref();
                if (derefComp && derefComp._timeSinceLastRender() >= 1) derefComp.render();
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

        window.requestAnimationFrame(() => this.syncAll());
    }

    static _addBinding(component: ComponentNode<any>, propKey: any, binder: any, binderKey: any) {
        this.bindings.push({
            component: new WeakRef(component),
            propKey,
            binder: new WeakRef(binder),
            binderKey,
            props: component._getProps()
        });

        if (!this.isRunning) {
            this.isRunning = true;
            window.requestAnimationFrame(() => this.syncAll());
        }
    }
}