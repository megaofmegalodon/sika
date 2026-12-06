import { ComponentNode } from "./ComponentNode.ts";

export type ComponentTagType = keyof HTMLElementTagNameMap | "fragment";

interface IComponent {
    create(tag?: ComponentTagType): ComponentNode<Record<string, never>>;
    create<T extends Record<string, unknown>>(tag: ComponentTagType, props: T): ComponentNode<T>;
    create<T extends Record<string, unknown>>(tag: ComponentTagType, props?: T): ComponentNode<T>;
}

export const Component: IComponent = {
    create<T extends Record<string, unknown>>(tag: ComponentTagType = "div", props?: T): ComponentNode<T> {
        return new ComponentNode(tag, (props ?? {}) as T);
    },
};