import { ComponentNode } from "../nodes/ComponentNode.ts";

export type ComponentTagType = keyof HTMLElementTagNameMap | "fragment";

interface IComponent {
    create(tag?: ComponentTagType): ComponentNode<Record<string, never>>;
    create<T extends Record<string, unknown>>(tag: ComponentTagType, props: T): ComponentNode<T>;
    create<T extends Record<string, unknown>>(tag: ComponentTagType, props?: T): ComponentNode<T>;

    load<T extends Record<string, unknown>>(node: ComponentNode<T>): void;
}

export const Component: IComponent = {
    create<T extends Record<string, unknown>>(tag: ComponentTagType = "div", props?: T): ComponentNode<T> {
        return new ComponentNode(tag, (props ?? {}) as T);
    },

    load<T extends Record<string, unknown>>(node: ComponentNode<T>) {
        node.render();
        document.body.appendChild(node.getNode());
    }
};