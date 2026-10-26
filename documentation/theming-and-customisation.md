# Theming and customisation

## Using the editor

Open **Settings > Appearance** (`/settings/appearance`), available to authenticated, verified users. The Theme Customizer stays on this page below the Light/Dark/System appearance selector.

The surrounding application layout is the preview: edits update the actual sidebar, header, backgrounds, controls, and other components using the edited tokens. There is no separate sample dashboard or preview card, and no navigation to the dashboard route is needed. The controls use the available settings width.

The customizer's **Editing Mode** switches both the colour map being edited and the application's appearance. Choosing Light or Dark saves that appearance preference, replacing System if it was selected. This appearance choice is separate from saving or discarding colour/radius changes. Use the appearance selector above the editor to return to System. Radius and fonts are shared between modes.

**Full screen** uses the browser's Fullscreen API for the entire application, keeping the real layout visible around the editor. Exit with the same button or Escape; the draft is preserved. If the browser refuses full screen, an error appears and editing continues normally.

1. Start with a preset, or search for a token by name. Presets replace the whole draft, including both colour maps and radius.
2. Enter a CSS colour (OKLCH, hex, RGB, HSL, or named colour), or use the popover, swatches, and sliders. Valid input is normalised to OKLCH. Invalid or empty input reverts on blur.
3. Adjust radius, inspect the real app layout in both modes and review contrast badges, then **Save Theme**.

Edits preview immediately. A token's reset removes its override and inherits its CSS default. Undo/redo keeps up to 50 history entries and groups continuous slider edits. Shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, and Ctrl/Cmd+Y; text fields retain native undo.

- **Discard** restores the saved theme and clears history.
- **Reset Draft Only** previews the current template defaults; it can be undone. Save to persist.
- **Reset & Save** removes browser overrides and clears history.
- Successful saves clear history. Failed saves keep the draft unsaved; failed persistent resets preserve current state.
- Leaving with unsaved edits prompts during Inertia navigation or browser unload. Confirming navigation or unmounting the editor discards the draft and restores saved styles. Cancel navigation to continue editing.

Presets: Default Olive, Zinc Slate, Electric Blue, Emerald Mint, Vivid Violet, Nordic Rose, and Warm Amber. Missing preset colours inherit application defaults.

## Where settings live

App-wide structural designs are selected in the Template section above the token editor; see [the template guide](../resources/js/templates/README.md). Personal token overrides are stored in localStorage under `app-theme:v1` and carry the template slug they were created against. Appearance uses a separate `appearance` key and a one-year cookie for server rendering. These preferences belong to the browser and origin, not the database user: they do not sync between devices, and accounts sharing the same browser/origin share the preferences.

The Blade boot script applies saved custom CSS before React starts to reduce flashes. Opening the editor initialises its shared store and cross-tab storage listener. Thereafter a clean draft follows saves in another tab; a dirty draft keeps local edits while updating its saved baseline. Tabs which have not opened the editor pick up changed customisations on reload.

## CSS and tokens

`resources/css/app.css` defines base colours in `:root` and `.dark`. Tailwind v4 maps those CSS variables to semantic utilities. Use those utilities in components:

```tsx
<div className="rounded-lg border border-border bg-card text-card-foreground">
    <button className="bg-primary text-primary-foreground">Continue</button>
</div>
```

Hard-coded colours and fixed shapes do not follow the corresponding tokens. Changing a token only affects components which actually use it. For example, chart colours need a chart that consumes those variables to be visible; editing those tokens does not add charts to the page. The `dark:` variant follows a `.dark` ancestor, which appearance sets on `<html>`.

| Group            | Tokens                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces         | `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`                                                                            |
| Brand/actions    | `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `accent`, `accent-foreground`                                                               |
| Neutral/feedback | `muted`, `muted-foreground`, `destructive`, `destructive-foreground`                                                                                              |
| Borders/focus    | `border`, `input`, `ring`                                                                                                                                         |
| Sidebar          | `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring` |
| Charts           | `chart-1` through `chart-5`                                                                                                                                       |

Opacity controls are offered for border/focus tokens and existing translucent colours; text and JSON colours can also preserve alpha.

The base `--radius` is `0.625rem`. The final `@theme inline` block defines the effective radius scale: sm x0.6, md x0.8, lg x1, xl x1.4, 2xl x1.8, 3xl x2.2, 4xl x2.6. The editor's pixel estimate assumes 16px per rem.

## Fonts

Inter Variable is bundled through `@fontsource-variable/inter` and selected in the `@theme` block. Fonts deliberately use non-inline theme declarations so generated `font-sans` and `font-heading` utilities keep runtime variable references. Vite also configures Instrument Sans loading, but it is not the default.

JSON supports `fonts.sans` and `fonts.heading` CSS font stacks. The store has `setFont`, but the current customizer has no font picker. A font stack does not load additional font files: bundle or load them separately. Heading changes apply to all `h1` through `h6` elements through the base layer, and to components using `font-heading`. Code and colour values keep their intentional monospace font.

## Import, export, and application defaults

**Import / Export** accepts a file or pasted JSON. Validate it, apply it to the draft, inspect both modes, and save. Import replaces the draft rather than merging. Export downloads the current draft, including unsaved edits, as `theme.json`.

```json
{
    "version": 1,
    "template": "default",
    "updatedAt": 1792972800000,
    "light": {
        "primary": "oklch(0.55 0.22 255)",
        "primary-foreground": "oklch(0.99 0 0)"
    },
    "dark": {
        "primary": "oklch(0.65 0.2 250)",
        "primary-foreground": "oklch(0.15 0.05 255)"
    },
    "radius": "0.625rem",
    "fonts": { "sans": "'Inter Variable', sans-serif" }
}
```

Validation allowlists the 32 colour tokens and normalises valid colours. Unknown tokens and invalid values are dropped. Radius accepts non-negative decimal values in `rem`, `px`, or `em`. Font stacks must be strings shorter than 200 characters, without block/declaration delimiters, angle brackets, backslashes, or line breaks.

The migration function sanitises missing/other versions on a best-effort basis when recognised overrides exist; it does not implement separate historical schemas. Empty version-1 payloads are valid and restore inherited defaults. Invalid JSON reports a parsing error.

**Copy CSS** generates `:root` and `.dark` blocks for the draft, omitting colour/radius values that exactly match captured defaults. Font overrides are included. To make a design the default for everyone, update the corresponding variables in `resources/css/app.css` using those blocks and build/deploy normally. Saving/exporting in the editor does not modify source files. Clear local overrides when checking new defaults and reload to refresh cached defaults.

## Implementation map

| Source                                   | Responsibility                                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `resources/views/app.blade.php`          | System dark-mode detection and pre-paint saved CSS; rejects malformed values before interpolation. |
| `resources/js/hooks/use-appearance.tsx`  | Light/dark/system state, root class, native colour scheme, appearance storage/cookie.              |
| `resources/js/lib/theme/types.ts`        | Allowed colour names and theme/storage types.                                                      |
| `resources/js/lib/theme/tokens.ts`       | Groups, metadata, contrast pairs, font options, fallback radius.                                   |
| `resources/js/lib/theme/presets.ts`      | Preset drafts and preview colours.                                                                 |
| `resources/js/lib/theme/apply.ts`        | Reads defaults, builds CSS, updates `style#theme-overrides`.                                       |
| `resources/js/lib/theme/storage.ts`      | Import validation, local persistence, JSON export.                                                 |
| `resources/js/lib/theme/store.ts`        | Saved/draft state, history, resets, presets, cross-tab updates.                                    |
| `resources/js/hooks/use-theme-editor.ts` | React store subscription and keyboard shortcuts.                                                   |
| `resources/js/components/theme/`         | Editor controls, contrast helpers, and action dialogs.                                             |

Default capture temporarily removes override CSS and the root dark class, reads light variables, then reads dark variables from a hidden `.dark` probe. It restores the class and style element afterward. Defaults are cached against the active template and refreshed when the template changes.

Normal edits batch CSS updates through `requestAnimationFrame`; operations such as undo, presets, imports, and restoration can apply immediately. React observes the store through `useSyncExternalStore`, with a separate server snapshot for hydration.

The appearance page (`resources/js/pages/settings/appearance.tsx`) mounts the editor within the existing settings and app layouts. The editor relies on the shared global stylesheet rather than rendering a mock dashboard. Its mode buttons update the existing appearance hook, and the editor follows changes from the page's appearance selector. The unused sample preview component has been removed.

## Extending and checking

For a new colour token, update `COLOR_TOKENS` in `types.ts`, metadata in `tokens.ts`, both mode defaults in `app.css`, and the Tailwind colour mapping. Add a contrast pair for text/surface combinations and use semantic utilities in consumers. Update presets only when they need explicit overrides. Import allowlisting and editor controls derive from those definitions.

For a new preset, append a `ThemePreset` in `presets.ts` with a unique ID, label, preview colours, and both override maps.

Contrast helpers estimate configured colour-pair ratios and can nudge foreground lightness. They ignore alpha compositing and do not establish full accessibility compliance. Check translucent colours, focus indicators, and actual component states visually in both modes. Defaults and presets are not guaranteed to pass every threshold.

```sh
node --test tests/theme.test.mjs
npm run types:check
```

The focused suite covers default capture, import validation, storage failure handling, boot-script safety, real-time global CSS updates before saving, undo/redo/discard, and server rendering of the Appearance page with its embedded customizer.

For editor changes, also check live edits, full-screen entry/exit, navigation cancellation/discard, reload persistence, import/export, both appearance modes, responsive layout, and blocked storage in the running app. The automated rendering checks do not replace interactive browser verification.

## Component conventions and regression guard

All app pages, auth layouts, navigation, form feedback, avatars, overlays, slider thumbs, toast surfaces, and loading progress use semantic theme colours. Informational/success and unsaved-state indicators use primary colours; errors and contrast warnings use destructive colours. Their text and icons retain the status meaning. Toast appearance follows the shared appearance hook, including system-mode changes.

For new components, reuse `resources/js/components/ui` and prefer `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `ring-ring`, and paired action colours such as `bg-primary text-primary-foreground`. Use scaled radii such as `rounded-sm`, `rounded-lg`, and `rounded-xl`. Preserve `rounded-full` for structural circles, pills, and tracks, and `rounded-none` for joined edges. Tooltip arrow geometry and inherited radii are intentional exceptions. Brand image pixels and avatars remain image content; QR codes keep their fixed scanning surface. Colour-picker swatches and preset data remain literal colour samples.

`components.json` already enables `tailwind.cssVariables` for generated shadcn components. Generated code still needs review: a generator can introduce hard-coded palette colours even with that setting.

The normal `npm run check` command now includes the theme guard. You can also run `npm run test:theme` directly after adding or generating components. It scans existing and future TypeScript/TSX source for fixed palette colours and arbitrary fixed corner radii, and verifies that compiled colour, radius, and font utilities retain their runtime CSS variable references. The narrow QR/tooltip exceptions are recorded in the test. This guard catches common regressions; it does not validate arbitrary third-party CSS or image pixels.
