---
title: Why your iframe turns opaque in dark mode
description: A host page adds a dark theme, and the iframe inside your component gets a white background. The cause is color-scheme, and the fix is one line.
date: 2026-12-23T12:00:00Z
categories: [css, web-components]
series: CSS and the shadow boundary
draft: true
---

Your component embeds an iframe with a transparent background. It looks right until a host page adds a dark theme. Then the frame turns into an opaque white box, and nothing in your code changed.

The cause is `color-scheme`. It is an inherited property, so it [crosses the shadow boundary](/blog/css-inheritance-across-the-shadow-boundary/) and reaches the `<iframe>` element in your component.

## What reaches the page loaded inside an iframe

The page inside an `<iframe>` is a separate document. It inherits no property, no custom property and no stylesheet from the page around it. The `<iframe>` element itself sits in your shadow tree and inherits like any other element, but those values style the frame's box, not the document inside.

From the embedding side, only these inputs reach the embedded page:

| Input | What the embedded page sees | Reference |
| --- | --- | --- |
| The `<iframe>` element's `color-scheme` | It becomes the embedded page's preferred scheme. Its `@media (prefers-color-scheme: dark)` follows your element, not the operating system. This works cross-origin. Safari is the exception: it keeps following the operating system. | [MDN: prefers-color-scheme, embedded elements](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme#embedded_elements) · [CSS Color Adjust §2.1](https://drafts.csswg.org/css-color-adjust-1/) |
| That same `color-scheme`, compared with the scheme of the embedded root | If they differ, the browser paints an opaque canvas, in the `Canvas` colour of the embedded page's scheme, instead of a transparent one. | [CSS Color Adjust §2.4](https://drafts.csswg.org/css-color-adjust-1/#color-scheme-effect) |
| The frame's size | The iframe's box is the embedded page's viewport: its `width` media queries and `vw`/`vh` units measure the frame, not the window. | [MDN: Viewport concepts](https://developer.mozilla.org/en-US/docs/Web/CSS/Viewport_concepts): "a width-based media query within the iframe document is relative to the iframe's viewport" |
| What is behind the frame | While the canvas stays transparent, your component's background, and the `<iframe>` element's own `background`, show wherever the embedded page paints nothing. | [CSS Color Adjust §2.4](https://drafts.csswg.org/css-color-adjust-1/#color-scheme-effect) |

Everything else has to be sent on purpose: a URL parameter, [`postMessage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage), or a style object passed to the provider's SDK. That is why hosted payment fields and similar widgets take their text colour and font as configuration.

## When the frame turns opaque

The first two rows work together:

- An embedded page that declares `color-scheme: light dark` follows your element's scheme. The schemes match and the frame stays transparent.
- An embedded page that declares only one scheme, or none, cannot follow. When your element's inherited scheme differs, the frame turns opaque.

<figure class="diagram" tabindex="0" role="group" aria-label="Diagram, scrollable">
<svg viewBox="0 0 680 382" role="img" aria-label="A dark host page passes its scheme to a nested iframe whose page is light, so the browser paints an opaque light canvas. Pinning color-scheme on the iframe avoids it.">
<marker id="scheme-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker>
<rect x="2" y="2" width="420" height="58" rx="4" style="fill:none;fill-opacity:.1;stroke:var(--muted)" stroke-width="1.25"/>
<text x="18" y="27" style="fill:var(--ink)" font-size="15" font-weight="650">Host page</text>
<text x="18" y="46" style="fill:var(--muted)" font-size="13">:root sets color-scheme: dark</text>
<path d="M212 60V81" style="stroke:var(--muted);fill:none" stroke-width="1.25" marker-end="url(#scheme-arrow)"/>
<rect x="2" y="82" width="420" height="58" rx="4" style="fill:none;fill-opacity:.1;stroke:var(--muted)" stroke-width="1.25"/>
<text x="18" y="107" style="fill:var(--ink)" font-size="15" font-weight="650">Custom element and its shadow root</text>
<text x="18" y="126" style="fill:var(--muted)" font-size="13">color-scheme inherits; nothing inside sets it again</text>
<path d="M212 140V161" style="stroke:var(--muted);fill:none" stroke-width="1.25" marker-end="url(#scheme-arrow)"/>
<rect x="2" y="162" width="420" height="58" rx="4" style="fill:none;fill-opacity:.1;stroke:var(--muted)" stroke-width="1.25"/>
<text x="18" y="187" style="fill:var(--ink)" font-size="15" font-weight="650">Nested iframe</text>
<text x="18" y="206" style="fill:var(--muted)" font-size="13">Used scheme dark; the page it loads is light</text>
<path d="M212 220V241" style="stroke:var(--muted);fill:none" stroke-width="1.25" marker-end="url(#scheme-arrow)"/>
<rect x="2" y="242" width="420" height="58" rx="4" style="fill:none;fill-opacity:.1;stroke:var(--muted)" stroke-width="1.25"/>
<text x="18" y="267" style="fill:var(--ink)" font-size="15" font-weight="650">Browser paints an opaque light canvas</text>
<text x="18" y="286" style="fill:var(--muted)" font-size="13">Schemes differ, so the frame is no longer transparent</text>
<path d="M212 300V321" style="stroke:var(--muted);fill:none" stroke-width="1.25" marker-end="url(#scheme-arrow)"/>
<rect x="2" y="322" width="420" height="58" rx="4" style="fill:light-dark(#b3261e, #ff9a90);fill-opacity:.1;stroke:light-dark(#b3261e, #ff9a90)" stroke-width="2"/>
<text x="18" y="347" style="fill:var(--ink)" font-size="15" font-weight="650">The component background is hidden</text>
<text x="18" y="366" style="fill:var(--muted)" font-size="13">Light text styled for a dark field becomes unreadable</text>
<rect x="470" y="144" width="208" height="94" rx="4" style="fill:light-dark(#1b7a3d, #7fd79b);fill-opacity:.1;stroke:light-dark(#1b7a3d, #7fd79b)" stroke-width="2"/>
<text x="486" y="168" style="fill:var(--ink)" font-size="15" font-weight="650">Fix: pin color-scheme</text>
<text x="486" y="188" style="fill:var(--muted)" font-size="13">on the iframe element to</text>
<text x="486" y="205" style="fill:var(--muted)" font-size="13">the scheme of the page it</text>
<text x="486" y="222" style="fill:var(--muted)" font-size="13">loads; the frame stays clear</text>
<path d="M470 191H423" style="stroke:var(--muted);fill:none" stroke-width="1.25" marker-end="url(#scheme-arrow)"/>
</svg>
<figcaption>How an inherited scheme turns a nested iframe opaque</figcaption>
</figure>

The trap is that nothing in your code changed. A page that adds a dark theme is enough, through `color-scheme: dark` on `:root` or a CSS framework's dark-mode attribute. If the embedded page was styled to match your component, for example with light text for a dark field, that text now sits on an opaque light canvas.

## Pin the scheme of the page it loads

Set `color-scheme` on the `<iframe>` element itself:

```css
/* The provider's page is light: keep the frame in the same scheme */
.card-field iframe {
  color-scheme: light;
}

/* The provider's page declares a dark scheme: match it instead */
.token-field iframe {
  color-scheme: dark;
}
```

The rule is not "always light". Pin the scheme the embedded page declares: in DevTools, inspect the frame's `<html>` and read its computed `color-scheme`. Then test your component on a host page with `:root { color-scheme: dark }` and again with `light`.

## References

**MDN**

- [prefers-color-scheme, embedded elements](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme#embedded_elements): iframes and SVG images follow the embedding element's `color-scheme`
- [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme): inherited; sets the canvas, form-control and scrollbar defaults
- [&lt;iframe>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe): a nested browsing context with its own document
- [Viewport concepts](https://developer.mozilla.org/en-US/docs/Web/CSS/Viewport_concepts): width media queries inside an iframe use the iframe's viewport
- [Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage): cross-origin messages between a page and an iframe

**Specifications**

- [CSS Color Adjust 1, effects of the used color scheme](https://drafts.csswg.org/css-color-adjust-1/#color-scheme-effect): the opaque canvas rule for embedded documents
