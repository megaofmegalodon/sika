<div align="center">
    <img src="./assets/deer.svg" alt="Sika Logo" width="110" />
    <h1>Sika</h1>
    <p>
        <strong>Lightweight, deterministic, method-chained UI component library.</strong>
    </p>
</div>

---

## Overview
**Sika** (`@megaofmegalodon/sika`) is a lightweight, zero-dependency TypeScript UI builder made for applications that want elegant component composition without heavy external dependencies.

---
## Installation
```bash
npm install @megaofmegalodon/sika
```

---
## Quick Start

```ts
```

---
## API Reference

### Component
| Method | Description | Layer | 
| :--- | :--- | :--- |
| `Component.create(tag?, initialState?)` | Creates a new typed `Component` wrapping a HTML element (defaults to `"div"`). | Direct Execution (Layer 1) |
| `Component.load(rootNode)` | Appends `rootNode` onto the document body and calls `rootNode.render()` automatically. | Direct Execution (Layer 1) + Tree Render (Layer 4) |

### Component Node
| Method | Description | Layer |
| :--- | :--- | :--- |
| `ComponentNode.setClass(className)` | Replaces the element's `className` string. | Direct (Layer 1) |
| `ComponentNode.addClass(...classNames)` | Adds one or more CSS classes. | Direct (Layer 1) |
| `ComponentNode.removeClass(...classNames)` | Removes one or more CSS classes. | Direct (Layer 1) |
| `ComponentNode.removeAllChildren()` | Marks existing children for removal so they detach on next render pass. | Lazy (Layer 3) |
| `ComponentNode.onEvent(type, listener, options?)` | Attaches an event listener to the underlying DOM node. | Direct (Layer 1) |
| `ComponentNode.removeEvent(type, listener, options?)` | Removes a previously attached event listener from the underlying DOM node. | Direct (Layer 1) |
| `ComponentNode.setTextContent(text)` | Sets `textContent` on the underlying DOM node. | Direct (Layer 1) |
| `ComponentNode.setOptions(options, propertyCopy?)` | Updates component options (`{ sync: "automatic" \| "manual" }`). | Direct (Layer 1) |
| `ComponentNode.onRender(cb)` | Registers the shader callback `(self, props) => void` that projects state onto DOM. | Shader (Layer 2) |
| `ComponentNode.keyBind(propKey, binder, binderKey)` | Binds a component prop to a property on a source state object. | Lazy (Layer 3) |
| `ComponentNode.refBind(ref)` | Binds a component to a reference. Sika will automatically execute a render pass whenever reference changes. This behavior is unaffected by the `{ sync: "manual" }` option configuration. | Lazy (Layer 3) + Tree Render (Layer 4) |
| `ComponentNode.sync()` | Pulls updated bounded values, prunes dead-bindings, and executes a render pass if state changed. | Tree Render (Layer 4) |
| `ComponentNode.render()` | Runs the node's shader callback, executes child removals, and renders children recursively. | Tree Render (Layer 4) |
| `ComponentNode.clone()` | Creates a new instance of `ComponentNode` that is a deep copy of the component, including its initial props, bindings, and child nodes. | Direct (Layer 1) |

---
## Execution Layers
Sika organizes behavior into four layers so you know when DOM changes happen:
- **Direct (Layer 1)**: Immediately mutates the DOM/element layer of the component.
- **Shader (Layer 2)**: Defines how current state is projected into the DOM when a render pass runs. Acts like a GPU shader between state and DOM mutations.
- **Lazy (Layer 3)**: Stages prop or internal state changes that are flushed when a render pass runs.
    - A render pass is executed by `node.sync()`, `StateSynchronizer`, or `node.render()`.
- **Tree Render (Layer 4)**: Recursively renders children and runs the node's `node.onRender()` shader callback.

---
## Memory
Sika handles the clean up of components automatically:
- `Automatic Cleanup (WeakRef)`: StateSynchronizer (`sync: "automatic"`) and manual bindings (`sync: "manual"`) hold WeakRefs to binders. When a component or binder is dropped by the GC, Sika automatically removes the binding from memory preventing stale objects and memory leaks.

---
## License
This project is licensed under MIT.