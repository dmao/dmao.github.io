---
title: Defending a web component from the page
description: How to control what a web component inherits from the page, and which styles to open up on purpose.
date: 2026-12-30T12:00:00Z
categories: [css, web-components]
series: CSS and the shadow boundary
draft: true
---

A shadow root keeps the page's selectors out, but [inherited values, custom properties and the root font size still get in](/blog/css-inheritance-across-the-shadow-boundary/). This article shows how to control each of those channels, then how to open the ones you choose.

## Defensive patterns

Decide for each channel whether the page should control it. Then either set the value yourself or document that you inherit it on purpose. Inheriting the page's `font-family`, for example, is often what embedders want.

### Reset inherited properties on `:host`

The broad option is `all: initial`, then set back what you want:

```css
:host {
  all: initial;            /* every inherited property back to its initial value */
  display: block;
  font-family: inherit;    /* keep the page's font on purpose */
  color: var(--mycard-text, #1a1a1a);
  font-size: 16px;
  line-height: 1.5;
  text-align: start;
}
```

Two limits: `all` does not touch custom properties, and it does not reset `direction` or `unicode-bidi` ([MDN: all](https://developer.mozilla.org/en-US/docs/Web/CSS/all)). If `all: initial` is too blunt (it also resets `font-family` to the browser's serif), list the properties you care about instead: `color`, `font-size`, `line-height`, `font-weight`, `text-align`, `letter-spacing`, `text-transform`, `white-space`, `visibility`, `cursor`.

### Know who wins on the host element

For normal declarations, the page's rules on `my-card` beat your `:host` rules. For `!important` declarations, it is the other way round: the inner context wins ([CSS Cascade 5, cascade context](https://drafts.csswg.org/css-cascade-5/#cascade-context)).

```css
:host { display: block; }               /* the page can override this */
:host([hidden]) { display: none !important; }  /* an invariant the page cannot break */
```

Use `!important` in `:host` only for invariants like this one.

### Stop `rem` from following the page

`rem` inside a shadow root still reads the page's `<html>` font size. Either size in `px`, or measure the root and divide it out:

```js
const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
this.style.setProperty('--root-px', rootPx);
```

```css
:host {
  /* 16px on any page, and still scales with the user's browser zoom */
  font-size: calc(1rem * (16 / var(--root-px, 16)));
}
```

Re-measure after the page's stylesheets load and when media queries can change the root size (resize, orientation).

### Own your custom properties

- Prefix every name (`--mycard-gap`, not `--gap`) so page variables cannot collide with yours.
- Define private values on `:host`, so they shadow any inherited value before you read them.
- For public, themeable values, read the page's value with a [`var()` fallback](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties): `var(--mycard-accent, #0a66c2)`.
- To stop a variable from inheriting at all, register it with `inherits: false`. Registrations are global even when written inside a shadow root, so prefix the name and register it once, for example with `CSS.registerProperty()`. A [second registration of the same name throws](https://developer.mozilla.org/en-US/docs/Web/API/CSS/registerProperty_static) `InvalidModificationError`.

### Pin `color-scheme`

Set the scheme your colours were designed for, so native controls, scrollbars and autofill match your theme rather than the page's ([MDN: color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme)):

```css
:host { color-scheme: light; }                   /* a light-only theme */
:host([theme="dark"]) { color-scheme: dark; }
```

Then pin each nested iframe to the scheme of the document it loads, as explained in [Why your iframe turns opaque in dark mode](/blog/why-your-iframe-turns-opaque-in-dark-mode/).

## Designing an intentional styling API

Once the accidental channels are closed, open the ones you choose. Each is part of your public API: renaming one breaks every page that uses it.

| Tool | Gives the page | Use it for |
| --- | --- | --- |
| Custom properties read with a fallback | One value, used wherever you decide | Theme tokens: colours, radius, spacing, fonts |
| `part="name"` + `::part(name)` | Any property of one element. `:hover` and other user-action pseudo-classes work; descendants and structural pseudo-classes do not | Letting the page restyle a button or a label completely ([MDN: ::part()](https://developer.mozilla.org/en-US/docs/Web/CSS/::part)) |
| `exportparts` | Parts of a nested component, re-exposed by its parent | Composed components ([MDN: exportparts](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/exportparts)) |
| `<slot>` | The page's own markup, styled by the page | Content the page owns: titles, icons, rich text ([MDN: &lt;slot>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/slot), [Using templates and slots](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_templates_and_slots)) |
| Attributes on the host, read with `:host([attr])` | A switch between designs you ship | Variants: size, density, light/dark |

```css
/* Inside the component */
:host {
  --_accent: var(--mycard-accent, #0a66c2);   /* public input, private name */
}
button {
  background: var(--_accent);
}
```

```html
<button part="action">Pay</button>
```

```css
/* In the page */
my-card { --mycard-accent: rebeccapurple; }
my-card::part(action):hover { filter: brightness(1.1); }
```

Reading public variables into private ones (`--_accent`) keeps a single place where the page's value enters, and lets you rename internals freely.

## Checklist for component authors

1. For every inherited property your design depends on, either set it on `:host` or decide to inherit it on purpose.
2. Size with `px`, a measured root, or tokens. Never a bare `rem` or `em` that silently follows the page.
3. Prefix every custom property, define private ones on `:host`, and read public ones with a fallback.
4. Set `color-scheme` on `:host` to the scheme your colours were made for.
5. Pin `color-scheme` on every nested `<iframe>` to the scheme of the document it loads.
6. Give the host element a `display` value and a `:host([hidden])` rule.
7. Treat `@property` names as global: the page and your component share one registry. Prefix them.
8. Expose styling on purpose: tokens, `::part`, slots and host attributes. Document them as API.
9. Test on a hostile page, and on its opposite:
   - `:root { color-scheme: dark }`, then `light`
   - `html { font-size: 62.5% }`, then `125%`
   - `body { text-align: center; line-height: 3; letter-spacing: 2px; color: magenta; font-family: cursive }`
   - `<html dir="rtl">`
   - `body { visibility: hidden }` with only your component made visible

## References

**MDN**

- [Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties): custom properties always inherit; `var()` fallback; invalid substitution falls back to the inherited or initial value
- [:host](https://developer.mozilla.org/en-US/docs/Web/CSS/:host) · [::part()](https://developer.mozilla.org/en-US/docs/Web/CSS/::part) · [exportparts](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/exportparts) · [::slotted()](https://developer.mozilla.org/en-US/docs/Web/CSS/::slotted) · [&lt;slot>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/slot)
- [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme): inherited; sets the canvas, form-control and scrollbar defaults
- [all](https://developer.mozilla.org/en-US/docs/Web/CSS/all): resets everything except `unicode-bidi`, `direction` and custom properties
- [@property](https://developer.mozilla.org/en-US/docs/Web/CSS/@property) · [CSS.registerProperty()](https://developer.mozilla.org/en-US/docs/Web/API/CSS/registerProperty_static): a second registration throws `InvalidModificationError`
- [&lt;length>: rem](https://developer.mozilla.org/en-US/docs/Web/CSS/length): the font size of the root element
- [Using templates and slots](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_templates_and_slots)

**Specifications**

- [CSS Cascade 5, cascade context](https://drafts.csswg.org/css-cascade-5/#cascade-context): outer context wins for normal declarations, inner context for `!important`
- [CSS Properties and Values API, shadow DOM](https://drafts.css-houdini.org/css-properties-values-api-1/#at-property-rule): property registrations are not scoped to a tree
