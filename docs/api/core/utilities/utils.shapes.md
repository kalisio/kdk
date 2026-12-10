# Shapes

## Overview

The `utils.shapes.js` module provides tools for generating HTML/SVG map marker shapes with optional icon, text, and HTML overlays. It is used throughout KDK to render styled point symbols for maps and legends.

## `Shapes`

The names of the available shapes, rendered by the [`ShapeFactory`](https://github.com/kalisio/common-ekosystem/tree/master/packages/common-graphics) of `@kalisio/common-graphics`.

| Name | Description |
|------|-------------|
| `circle` | A filled circle. |
| `rect` | A square rectangle. |
| `rounded-rect` | A rectangle with rounded corners. |
| `diamond` | A rotated square. |
| `triangle` | An upward-pointing triangle. |
| `triangle-down` | A downward-pointing triangle. |
| `triangle-left` | A left-pointing triangle. |
| `triangle-right` | A right-pointing triangle. |
| `star` | A five-pointed star. |
| `marker-pin` | A map pin (teardrop) shape. Anchor: `bottom-center`. |
| `square-pin` | A rounded speech-bubble pin. Anchor: `bottom-center`. |
| `round-pin` | A pin with a round head and a thin tail. Anchor: `bottom-center`. |

## Functions

### `createShape(options)`

Generates an HTML string representing a styled SVG shape with optional overlays, suitable for use as a Leaflet `DivIcon` or any inline HTML context.

- **Parameters:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `shape` | `string \| Object` | — | Predefined shape name (from `Shapes`) or a custom shape object with `viewBox`, `content`, and optional `translation`, `rotation`. |
| `key` | `string` | | Cache key to reuse the rendered SVG. It is managed by the caller and must differ for each rendering configuration (shape, size, colors, stroke, icon, text). |
| `anchor` | `string` | shape anchor | Position of the shape located at its coordinates, e.g. `middle-center` or `bottom-center`. Overrides the anchor of the shape, e.g. to center a pin. |
| `size` | `Array` | — | `[width, height]` in pixels. Overrides `radius`. |
| `radius` | `number` | — | Used to compute size via the shape's `radiusToSize` function (default: `radius * 2`). Ignored if `size` is set. |
| `color` | `string` | `none` | Fill color. Accepts Quasar palette names, HTML color names, or CSS color values. |
| `opacity` | `number` | — | Fill opacity (0–1). |
| `stroke` | `Object` | — | Stroke style: `{ color, width, opacity, cap, join, dashArray, dashOffset, alignment }`. `alignment` is `center` (default) to draw the stroke across the outline or `inner` to draw it inside the shape. |
| `icon` | `Object` | — | Icon overlay: `{ classes, url, symbol, color, opacity, size, translation, rotation }`. Provide `classes` for font icons, `url` for image icons, or `symbol` for SVG `<use>` references. |
| `text` | `Object` | — | Text overlay: `{ label, classes, color, size, translation, rotation }`. |
| `html` | `string` | — | Arbitrary HTML overlay centered within the shape. |
| `extraStyle` | `string` | `''` | Additional CSS style string applied to the container div. |
| `id` | `string` | — | Optional `id` attribute for the container div. |

- **Returns:** `Object` with:
  - `html` *(string)*: The complete HTML string.
  - `size` *(Object)*: `{ width, height }` in pixels.
  - `anchor` *(string)*: The anchor point descriptor (e.g. `'middle-center'`, `'bottom-center'`).

## Usage

```javascript
import { createShape } from '@kalisio/kdk/core.client'

const { html, size, anchor } = createShape({
  shape: 'marker-pin',
  radius: 16,
  color: 'red',
  icon: { classes: 'las la-fire', color: 'white', size: 12 }
})
```
