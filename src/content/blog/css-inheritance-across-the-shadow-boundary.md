---
title: CSS inheritance across the shadow boundary
description: Shadow DOM scopes selectors, not inheritance. Here is everything the outer page can still push into your component.
date: 2026-12-16T12:00:00Z
categories: [css, web-components]
series: CSS and the shadow boundary
---

Shadow DOM scopes **selectors**, not **inheritance**. A rule written in the page can never match an element inside a shadow root: ["the page CSS does not affect nodes inside the shadow DOM"](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM). But any inherited property, and every custom property, set on the host element or on one of its ancestors still flows into the shadow tree ([web.dev: inheritable styles continue to inherit in shadow DOM](https://web.dev/articles/shadowdom-v1)), unless the component sets it again.

This article explains where that inheritance comes from and lists every channel the outer page can use to reach inside. It assumes you know the cascade and the basics of custom elements.

## How inheritance reaches a shadow tree

The browser [computes inheritance](https://drafts.csswg.org/css-shadow-1/) on the **flat tree**: the document with each shadow root put in place of its host's children, and each slotted node moved into its slot. So:

- The top-level elements of a shadow root inherit from the **host element**.
- The host element inherits from its light-DOM parent, like any other element.
- A slotted element inherits from the **`<slot>`** it is assigned to, not from its light-DOM parent. This applies to CSS properties; the HTML `lang` and `dir` attributes still follow the DOM parent ([MDN: Using shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM)).

```html
<body style="color: green; font: 24px/2 cursive; text-align: center">
  <my-card>
    <span>Slotted text</span>
  </my-card>
</body>
```

```js
class MyCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <p class="title">Inside the shadow root</p>
      <slot></slot>
    `;
  }
}
customElements.define('my-card', MyCard);
```

The paragraph inside the shadow root renders green, in a cursive font, 24 px, double-spaced and centred. The page's `p { … }` or `.title { … }` rules could not have reached it, yet five values from `<body>` did. The component has no styles of its own.

Try it. This is a real shadow root: untick a line to remove it from the page.

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>body</code></legend>
      <label><input type="checkbox" name="color" checked /> <code>color: green</code></label>
      <label><input type="checkbox" name="family" checked /> <code>font-family: cursive</code></label>
      <label><input type="checkbox" name="size" checked /> <code>font-size: 24px</code></label>
      <label><input type="checkbox" name="leading" checked /> <code>line-height: 2</code></label>
      <label><input type="checkbox" name="align" checked /> <code>text-align: center</code></label>
    </fieldset>
    <fieldset>
      <legend><code>.title</code></legend>
      <label><input type="checkbox" name="title" checked /> <code>text-decoration: underline</code></label>
    </fieldset>
  </div>
  <div class="demo__page">
    <p class="title">In the page</p>
    <my-card>
      <template shadowrootmode="open">
        <p class="title">Inside the shadow root</p>
        <slot></slot>
      </template>
      <span>Slotted text</span>
    </my-card>
  </div>
  <figcaption>The dashed box is the component. The <code>body</code> values reach all three texts. The underline stops at the component: the paragraph in the shadow root has the class <code>title</code> too, but the page’s rule cannot reach it.</figcaption>
</figure>

The same flat-tree rule decides `em` and `%` values: an `em` inside the shadow tree is relative to the font size inherited from the page ([MDN: &lt;length>](https://developer.mozilla.org/en-US/docs/Web/CSS/length)).

## Every channel the outer page can push through

Inheritance is the main channel, but not the only one. Each row below reaches past the shadow boundary without a selector matching anything inside.

| Channel | Page-side example | Effect inside the component |
| --- | --- | --- |
| Inherited properties | `body { color: #fff; text-align: center }` | Every element that does not set the property takes the page's value ([MDN: Inheritance](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Inheritance)). |
| Custom properties | `:root { --gap: 40px }` | All `--*` properties inherit by default ([MDN: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)). A page variable with the same name as yours wins wherever you read it without defining it first. |
| `color-scheme` | `:root { color-scheme: dark }`, or a framework theme attribute that sets it | Changes the default colours of form controls, scrollbars, autofill and `Canvas`/`CanvasText`, and decides whether a nested iframe stays transparent ([MDN: color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme)). |
| Root font size | `html { font-size: 62.5% }` | `rem` is always relative to the document's `<html>`. A shadow root has no root of its own, so every `rem` in the component shrinks ([MDN: rem](https://developer.mozilla.org/en-US/docs/Web/CSS/length)). |
| Rules on the host element | `my-card { display: none; color: red; margin: 2rem }` | The page styles the host like any element. For normal declarations, the page's rules beat the component's `:host` rules ([web.dev](https://web.dev/articles/shadowdom-v1), [CSS Cascade 5](https://drafts.csswg.org/css-cascade-5/#cascade-context)). Inherited values set here flow inward. |
| `::part()` | `my-card::part(label) { color: red }` | Styles any element the component exposed with `part="label"`. Closed if the component exposes no parts ([MDN: ::part()](https://developer.mozilla.org/en-US/docs/Web/CSS/::part)). |
| `::slotted` content | `my-card span { color: red }` | Slotted nodes belong to the page, so page rules match them directly and beat the component's `::slotted()` rules ([MDN: ::slotted()](https://developer.mozilla.org/en-US/docs/Web/CSS/::slotted), [web.dev](https://web.dev/articles/shadowdom-v1)). |
| `@font-face`, `@property` | Fonts and registered properties declared in the document | Fonts the page declares with `@font-face` are usable inside your tree. `@property` registrations are global: the page and every shadow tree share one registration map, so a page that registers a property with your name changes yours too ([CSS Properties and Values API](https://drafts.css-houdini.org/css-properties-values-api-1/#at-property-rule)). |
| Environment | `prefers-color-scheme`, `prefers-reduced-motion`, forced colors, zoom, viewport size | Read from the user and the window, the same for every tree. Media queries inside the shadow root see the page's viewport, not the component's size ([MDN: @media width](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/width)). |
| Attributes on ancestors | `<html lang="ar" dir="rtl">` | `dir` sets `direction`, which inherits. `lang` reaches `:lang()`, hyphenation and `quotes`. |

The four that follow are live. Lines with a checkbox are the page's CSS; the others belong to the component.

### A custom property with the same name

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>:root</code></legend>
      <label><input type="checkbox" name="gap" checked /> <code>--gap: 40px</code></label>
    </fieldset>
    <div class="demo__own">
      <p><code>.row</code> in the component</p>
      <p><code>gap: var(--gap, 8px)</code></p>
    </div>
  </div>
  <div class="demo__page">
    <my-card>
      <template shadowrootmode="open">
        <style>.row { display: flex; gap: var(--gap, 8px); } i { width: 2.5rem; height: 2.5rem; background: green; }</style>
        <div class="row"><i></i><i></i><i></i></div>
      </template>
    </my-card>
  </div>
  <figcaption>The component meant 8 px. The page happens to use the same name for something else, and its value wins.</figcaption>
</figure>

### A rule on the host

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>my-card</code></legend>
      <label><input type="checkbox" name="border" checked /> <code>border: 4px solid green</code></label>
      <label><input type="checkbox" name="padding" checked /> <code>padding: 0</code></label>
      <label><input type="checkbox" name="display" /> <code>display: none</code></label>
    </fieldset>
    <div class="demo__own">
      <p><code>:host</code> in the component</p>
      <p><code>border: 1px solid gray</code></p>
      <p><code>padding: 1.5rem !important</code></p>
    </div>
  </div>
  <div class="demo__page">
    <my-card class="plain">
      <template shadowrootmode="open">
        <style>:host { display: block; border: 1px solid gray; padding: 1.5rem !important; }</style>
        Inside the shadow root
      </template>
    </my-card>
  </div>
  <figcaption>The page’s border beats the one in <code>:host</code>. The padding holds, because <code>!important</code> reverses the order: the component wins. Tick the last line, and the whole component is gone.</figcaption>
</figure>

### Parts and slotted content

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>my-card::part(label)</code></legend>
      <label><input type="checkbox" name="part" checked /> <code>color: green</code></label>
    </fieldset>
    <fieldset>
      <legend><code>my-card p</code></legend>
      <label><input type="checkbox" name="inner" checked /> <code>color: green</code></label>
    </fieldset>
    <fieldset>
      <legend><code>my-card span</code></legend>
      <label><input type="checkbox" name="slotted" checked /> <code>color: green</code></label>
    </fieldset>
  </div>
  <div class="demo__page">
    <my-card>
      <template shadowrootmode="open">
        <p part="label">Exposed as a part</p>
        <p>Not exposed</p>
        <slot></slot>
      </template>
      <span>Slotted text</span>
    </my-card>
  </div>
  <figcaption>Two of the three rules get in. <code>my-card p</code> matches nothing: both paragraphs are in the shadow root, and only the first one is exposed with <code>part="label"</code>.</figcaption>
</figure>

### The colour scheme

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>:root</code></legend>
      <label><input type="checkbox" name="scheme" checked /> <code>color-scheme: dark</code></label>
    </fieldset>
    <div class="demo__own">
      <p><code>:host</code> in the component</p>
      <p><code>background: Canvas</code></p>
      <p><code>color: CanvasText</code></p>
    </div>
  </div>
  <div class="demo__page">
    <my-card class="plain">
      <template shadowrootmode="open">
        <style>:host { display: block; padding: 1.5rem; background: Canvas; color: CanvasText; } label { display: block; margin-bottom: 1rem; } input { max-width: 100%; box-sizing: border-box; }</style>
        <label>Name <input type="text" /></label>
        <button type="button">A native button</button>
      </template>
    </my-card>
  </div>
  <figcaption>Nothing here sets a dark colour. The page changed one inherited value, and the browser redrew the field, the button and the system colours.</figcaption>
</figure>

The useful mental model: the page cannot pick your elements, but it can set the **starting values** they inherit and the **environment** they are drawn in.

## Inherited properties worth knowing

Most layout and box properties do not inherit. Text, colour and interaction properties mostly do. These are the ones that most often surprise component authors:

| Group | Inherited properties |
| --- | --- |
| Colour | `color`, `color-scheme`, `accent-color`, `caret-color` |
| Font | `font` and its longhands (`font-family`, `font-size`, `font-weight`, `font-style`, `font-variant`, `font-stretch`), `font-feature-settings`, `font-variation-settings`, `font-kerning`, `font-synthesis` |
| Text layout | `line-height`, `text-align`, `text-indent`, `text-transform`, `letter-spacing`, `word-spacing`, `white-space`, `word-break`, `overflow-wrap`, `hyphens`, `tab-size`, `text-shadow`, `text-rendering`, `-webkit-font-smoothing` |
| Direction | `direction`, `writing-mode`, `text-orientation` |
| Interaction | `cursor`, `pointer-events`, `visibility` |
| Lists and tables | `list-style`, `quotes`, `border-collapse`, `border-spacing`, `caption-side`, `empty-cells` |
| Custom properties | every `--*` property, unless registered with `@property` and `inherits: false` |

To check any property, open its MDN page and read **Inherited** in the Formal definition box, for example [text-align](https://developer.mozilla.org/en-US/docs/Web/CSS/text-align), [letter-spacing](https://developer.mozilla.org/en-US/docs/Web/CSS/letter-spacing), [line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/line-height), [cursor](https://developer.mozilla.org/en-US/docs/Web/CSS/cursor), [visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/visibility) and [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme).

Three of these cause most bugs in practice:

- **`text-align: center`** on a page wrapper centres every line of text in the component.
- **`visibility: hidden`** on an ancestor hides the component, but a child with `visibility: visible` reappears, which surprises people used to `display: none` ([MDN: visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/visibility)).
- **`color-scheme`** silently changes native controls, and decides whether a nested iframe stays transparent.

The second one is the strangest, so here it is:

<figure class="demo">
  <div class="demo__code">
    <fieldset>
      <legend><code>my-card</code></legend>
      <label><input type="checkbox" name="visibility" checked /> <code>visibility: hidden</code></label>
    </fieldset>
    <div class="demo__own">
      <p><code>.badge</code> in the component</p>
      <p><code>visibility: visible</code></p>
    </div>
  </div>
  <div class="demo__page">
    <my-card>
      <template shadowrootmode="open">
        <style>.badge { visibility: visible; }</style>
        <p>The rest of the component</p>
        <p class="badge">The badge</p>
      </template>
    </my-card>
  </div>
  <figcaption>The page hides the component, border included, but the badge is still there. Untick the line to see the rest.</figcaption>
</figure>

## What does not cross the boundary

- **Selectors.** `input`, `.button`, `#app *` and `[data-x]` in the page never match elements inside a shadow root ([web.dev: CSS selectors from the outer page don't apply inside your component](https://web.dev/articles/shadowdom-v1)). This includes the page's resets: `* { box-sizing: border-box }` applies to the host element but not to anything inside it.
- **Non-inherited properties** such as `margin`, `padding`, `border`, `background`, `display`, `width` and `box-sizing`. The page can set them on the host element only.
- **Combinators into the tree.** `my-card > p` and `my-card p` match light-DOM children only. The old `>>>` and `/deep/` combinators were removed from browsers.
- **The page's `:root` and `body` rules as selectors.** Inside a shadow root `:root` and `body` match nothing, which is why components use `:host` for their base styles. The values set on the real `:root` and `body` still arrive through inheritance.
- **Anything into an iframe.** A document loaded in an `<iframe>` inherits nothing from the page around it, not even custom properties: it is a [nested browsing context with its own document](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe). A few inputs still reach it, such as the frame's size and its `color-scheme`.

The reverse direction is also closed: the component's styles never leak out, and `:host-context()`, the selector meant to read the page's state, is deprecated and [was removed from the specification](https://developer.mozilla.org/en-US/docs/Web/CSS/:host-context), so do not rely on it.

## References

**MDN**

- [Using shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM): page CSS does not affect nodes inside the shadow DOM
- [Inheritance](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Inheritance): inherited vs non-inherited properties
- [Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties): custom properties always inherit; `var()` fallback; invalid substitution falls back to the inherited or initial value
- [:host](https://developer.mozilla.org/en-US/docs/Web/CSS/:host) · [::part()](https://developer.mozilla.org/en-US/docs/Web/CSS/::part) · [exportparts](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/exportparts) · [::slotted()](https://developer.mozilla.org/en-US/docs/Web/CSS/::slotted) · [&lt;slot>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/slot)
- [:host-context()](https://developer.mozilla.org/en-US/docs/Web/CSS/:host-context): deprecated, removed from the specification
- [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme): inherited; sets the canvas, form-control and scrollbar defaults
- [&lt;length>: rem](https://developer.mozilla.org/en-US/docs/Web/CSS/length): the font size of the root element
- [@media width](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/width): the width of the viewport
- [CSS scoping](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scoping): guide to the shadow DOM scoping selectors
- [visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/visibility): inherited; a `visible` descendant shows inside a hidden parent
- Inherited text properties: [text-align](https://developer.mozilla.org/en-US/docs/Web/CSS/text-align) · [letter-spacing](https://developer.mozilla.org/en-US/docs/Web/CSS/letter-spacing) · [line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/line-height) · [cursor](https://developer.mozilla.org/en-US/docs/Web/CSS/cursor)
- [&lt;iframe>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe): a nested browsing context with its own document

**Specifications**

- [CSS Shadow Module Level 1](https://drafts.csswg.org/css-shadow-1/): CSS uses the flattened element tree for inheritance; slotted elements inherit from their slot
- [CSS Cascade 5, cascade context](https://drafts.csswg.org/css-cascade-5/#cascade-context): outer context wins for normal declarations, inner context for `!important`
- [CSS Properties and Values API, shadow DOM](https://drafts.css-houdini.org/css-properties-values-api-1/#at-property-rule): property registrations are not scoped to a tree

**Articles**

- [web.dev: Shadow DOM v1, self-contained web components](https://web.dev/articles/shadowdom-v1): inheritable styles continue to inherit in shadow DOM; outside styles win over `:host`; outer-page styles keep applying to slotted nodes
