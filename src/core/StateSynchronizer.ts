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

    private static keyBindings: PropBindings<any, any>[] = [];
    private static internalIndexCache: number[] = [];
    private static invalidBindings: number[] = [];

    private static syncAll() {
        const internalIndexCache = this.internalIndexCache;
        internalIndexCache.length = 0;

        const invalidBindings = this.invalidBindings;
        invalidBindings.length = 0;

        const keyBindings = this.keyBindings;
        const keyBindingsLength = keyBindings.length;

        if (keyBindingsLength === 0) {
            this.isRunning = false;
            return;
        }

        for (let i = 0; i < keyBindingsLength; i++) {
            const keyBinding = keyBindings[i];

            const binder = keyBinding.binder.deref();
            const hasDereferencedComp = keyBinding.component && !keyBinding.component.deref();

            if (hasDereferencedComp || binder === undefined) {
                invalidBindings.push(i);
                continue;
            }

            const propKey = keyBinding.propKey;
            const binderKey = keyBinding.binderKey;
            const props = keyBinding.props;

            if (binder[binderKey] !== props[propKey]) {
                props[propKey] = binder[binderKey];
                internalIndexCache.push(i);
            }
        }

        const internalIndexCacheLength = internalIndexCache.length;
        for (let i = 0; i < internalIndexCacheLength; i++) {
            const index = internalIndexCache[i];
            const binding = this.keyBindings[index];

            if (binding && binding.component) {
                const derefComp = binding.component.deref();
                if (derefComp && derefComp._timeSinceLastRender() >= 1) derefComp.render();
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

        window.requestAnimationFrame(() => this.syncAll());
    }

    static _addBinding(component: ComponentNode<any>, propKey: any, binder: any, binderKey: any) {
        this.keyBindings.push({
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