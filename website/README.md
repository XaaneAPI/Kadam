# KadamOne website

The public marketing site for KadamOne. Plain HTML, CSS and JavaScript — no build
step, no framework, no bundler.

```text
website/
├─ index.html    all page content
├─ styles.css    design tokens, layout, animation
├─ main.js       scroll reveal, counters, nav, FAQ accordion
└─ favicon.svg
```

## Running it locally

```bash
npx serve website -l 4321
```

Then open <http://localhost:4321>.

## Deploying

Any static host works, because the output _is_ the source. There is nothing to build.

- **Vercel** — set the project root to `website/`, framework preset "Other", leave the
  build command empty and the output directory as `.`.
- **Netlify / Cloudflare Pages** — publish directory `website`, no build command.
- **GitHub Pages** — serve the `website/` folder directly.

### Wiring up the download button

The download buttons read platform-specific URLs from the `<html>` element in
`index.html`:

```html
<html
  lang="en"
  data-download-url-windows="https://example.com/KadamOne-v1.2.0-win-x64.zip"
  data-download-url-android="https://example.com/KadamOne-v1.2.0-android-arm64.apk"
></html>
```

If a platform attribute is missing, that button explains that its release is not
published instead of silently navigating nowhere.

## Design

Tokens live at the top of `styles.css`. The palette is warm and paper-like — cream
background, terracotta accent — with `Caprasimo` for display type and `Figtree` for
body text, both loaded from Google Fonts.

## Animation

Motion is a progressive enhancement, layered so the page is never dependent on it:

- Content is only hidden for the reveal animation when scripting is available. The
  inline script in `<head>` adds a `js` class, and `.reveal` is only transparent under
  that class — so with JavaScript disabled the page renders fully.
- Reveals use `IntersectionObserver`, **plus** a scroll listener and an on-load pass.
  Some contexts (background tabs, embedded and non-compositing renderers) never emit
  intersections, and without the fallback the page would scroll as a blank column.
- The scroll throttle uses a timestamp rather than `requestAnimationFrame`, and the
  counters have a `setTimeout` that force-settles the final value. rAF is suspended in
  exactly the situations these fallbacks exist for, which would otherwise leave every
  statistic reading "0".
- `prefers-reduced-motion: reduce` disables all of it, and the page still reaches the
  same final state.

### Two layout traps worth remembering

- `overflow-x: hidden` on `<body>` turns the body into its own scroll container and
  **stops the page scrolling entirely**. `overflow-x: clip` on `<html>` forces
  `overflow-y` to clip and does the same. Neither is used here; elements that overflow
  clip themselves instead.
- A `display: flex` rule beats the browser's `[hidden] { display: none }`, which left
  the mobile menu permanently open. `.nav-mobile[hidden]` restores it.
