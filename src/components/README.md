# src/components/

This directory is reserved for reusable UI fragments — either static HTML snippets or
JavaScript-rendered component helpers.

**Current status:** Empty placeholder. No components have been extracted yet.

**Intended use:**
- Self-contained, reusable markup/render functions (e.g., a `projectCard(data)` renderer,
  a `socialLink(platform, url)` builder, or a toast template).
- Each component file should export a pure function that accepts data and returns a DOM
  element or HTML string; it must NOT import from `src/styles/` or contain inline `<style>`
  blocks (style concerns belong in `src/styles/`).
- Data for components should be sourced exclusively from `src/data/content.js`; no
  hardcoded factual strings are permitted here.

**When to add a component:**
- A markup pattern is repeated more than twice across pages.
- A JS module needs to programmatically render a chunk of UI from dynamic data.
