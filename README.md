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
| `ComponentNode.setClass(className)` | | Direct (Layer 1) |
| `ComponentNode.addClass(...classNames)` | | Direct (Layer 1) |
| `ComponentNode.removeClass(...classNames)` | | Direct (Layer 1) |
| `ComponentNode.removeAllChildren(childNode)` | | Lazy (Layer 3) |
| `ComponentNode.onEvent(type, listener, options?)` | | Direct (Layer 1) |
| `ComponentNode.removeEvent(type, listener, options?)` | | Direct (Layer 1) |
| `ComponentNode.setTextContent(text)` | | Direct (Layer 1) |
| `ComponentNode.setOptions(options, propertyCopy?)` | | Direct (Layer 1) |
| `ComponentNode.onRender(cb)` | | Shader (Layer 2) |
| `ComponentNode.bindProp(propKey, binder, binderKey)` | | Lazy (Layer 3) |
| `ComponentNode.sync()` | | Tree Render (Layer 4) |
| `ComponentNode.render()` | | Tree Render (Layer 4) |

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