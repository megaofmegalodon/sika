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
- **Direct (Layer 1)**:
- **Shader (Layer 2)**:
- **Lazy (Layer 3)**:
- **Tree Render (Layer 4)**:

---

## License
This project is licensed under MIT.