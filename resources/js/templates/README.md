# App-wide templates

## Designs and ownership

| Name        | Slug      | Structure                                                                 |
| ----------- | --------- | ------------------------------------------------------------------------- |
| Olive Grove | `default` | Icon rail, central attendance/admissions overview, right activity column. |
| Horizon     | `horizon` | Expandable sidebar, learning cards, agenda and school profile.            |
| Atelier     | `atelier` | Rounded workspace, finance overview, admissions and collections.          |

Open **Settings > Appearance > Template**. Cards preview the real application layout, tokens and component skin. **Save for everyone** persists the selection; **Discard template preview** restores the saved template. Token saving is a separate browser-local action. Navigating away warns about unsaved template/token changes. Layout swaps preserve the token store, including unsaved edits.

`config/templates.php` is the authoritative whitelist and UI manifest. Frontend template definitions describe their code and capabilities; they do not authorize additional server slugs. A slug must match its directory name. All authenticated users currently pass `manage-templates`, as explicitly requested. Replace the marked gate in `AppServiceProvider` when roles/RBAC are introduced. The PUT endpoint authorizes the gate independently of the UI. Denied users see the saved choice read-only.

## What moved into Default

The original active app/sidebar/header, auth shell/card, settings layout/navigation, and Heading markup now live in `default/layouts` and `default/kit`. The original inactive card auth variant is reused by Atelier; the inactive header-layout variant lives in Default. No shadcn primitives were copied into any template.

The initial Default refactor preserved the original layout. The reference redesign now uses a compact icon rail and school dashboard. One intentional accessibility correction changes the base light muted foreground from OKLCH lightness 0.58 to 0.54: the original muted pair measured 3.86:1; all configured Default text pairs now meet AA. `default.css` provides structural skin rules and relies on the base token palette.

## Contract, slots and Kit

`contract.ts` contains required page slots (`app`, `auth`, `settings`, `public`), optional structural slots (`sidebar`, `header`, `settingsNav`, `authCard`, `dashboard`), props, Kit types, and `defineTemplate`.

Every template supplies lazy loaders for required slots. Default supplies every slot, enforced with `Record<SlotName, LayoutLoader>`. Omitted optional slots and Kit entries resolve to Default. `capabilities.navigation` identifies sidebar versus topbar designs. Shared components can read it through `useTemplate()` instead of inspecting a slug.

The Kit is intentionally small: `PageHeader`, `PageSection`, `EmptyState`, `StatCard`. These own semantic structure that can vary by design. Inputs, buttons, cards, dialogs, tables, and other shadcn primitives remain shared. Skin differences use CSS and `data-slot`.

## Inertia v3 and SSR loading

The installed React adapter accepts layout resolver callbacks returning named/component layout descriptors. `slot('settings', props)` returns the app slot outside the settings slot; other page slots return one descriptor. Component identities remain stable across visits, so Inertia can preserve layouts. Existing breadcrumbs and auth titles are descriptor props, not a v2 render-function assumption. Dynamic two-factor titles continue to use Inertia v3 `setLayoutProps`.

Both `app.tsx` and the new `ssr.tsx` use `templates/inertia.tsx`. Its `resolvePage(name, page)` awaits `loadTemplate(page.props.template)` before returning the page component. The active module and all of its slot component loaders are therefore resolved before the first render or hydration. `withApp` synchronously reads that prepared definition and wraps Inertia in `TemplateProvider`, the tooltip provider, and the toaster.

There is no async `setup` workaround: the installed `withApp` API is synchronous, and the async page resolver is the preload boundary. The installed `@inertiajs/vite` plugin wraps the exported SSR `createInertiaApp` call in a per-request renderer and a production server bootstrap. Template module caches contain immutable definitions/components only; active selection is provider state created separately per SSR render, preventing selection leakage between requests.

Definitions and layout modules are code-split through lazy `import.meta.glob` and dynamic imports. Normal visits load the active design plus Default as the required optional-slot/Kit/loading fallback. They do not load other inactive design modules. The local gallery deliberately loads all designs. CSS for all designs is included up front so the server-rendered `data-template` has its skin on first paint.

For later Inertia visits the resolver preloads the newly shared slug. Layout slots synchronise a newly shared slug in a layout effect before paint; the root provider also handles navigation events and cancels stale preview requests, without a full reload. During explicit live preview loading, Default's component tree is the fallback. A request sequence prevents an older preview request from replacing a newer preview or navigation. Chunk failure returns Default and shows an error toast; failure of the Default bundle itself cannot be recovered without fixing asset delivery/reloading.

## CSS, tokens and appearance

`app.css` imports `resources/css/templates/<slug>.css` after base `:root` and `.dark` declarations. The build resolves these imports in place. Each non-default stylesheet declares all 32 existing colour tokens, `--radius`, `--font-sans`, and `--font-heading` for light and dark. There was no separate section 7 in the supplied addendum, so the existing token contract is the baseline.

Light selectors are `[data-template="slug"]`; dark selectors are `[data-template="slug"].dark, [data-template="slug"] .dark`. The light attribute selector and plain `:root` both have specificity 0,1,0; later source order makes template values win. Dark template selectors are more specific than plain `.dark`. No `:root` prefix is used, allowing nested preview wrappers. Runtime personal overrides are inserted after the stylesheets and remain the final per-browser layer.

Skin rules target `[data-template="slug"] [data-slot="..."]` for spacing, borders, shadows and weight. Only missing structural `data-slot` markers were added; shared shadcn components were not forked. Existing circles/pills and QR-code contrast retain their structural/scanning purpose.

Template code only writes `document.documentElement.dataset.template`. It does not replace the `class` attribute or operate light/dark classes. There is no active next-themes provider: the existing appearance hook owns `.dark` and native `color-scheme`. An unused next-themes dependency remains installed; introducing another provider would create competing appearance state.

## Personal token overrides

The existing `app-theme:v1` payload now includes `template`. Older untagged browser values are treated as Default. The boot script applies overrides only when their stored slug matches the server-selected template, so old colours cannot flash over a new design before hydration.

When overrides belong to another template, a dialog offers **Keep overrides** or **Clear overrides**. Existing saved and unsaved token fields are retained until the choice. Keeping attaches the overrides to the new design; an already-dirty token draft stays unsaved. Clearing explicitly removes browser overrides. A template change in another admin's visit response follows the same reconciliation path. Invalid imports retain the existing validation boundaries.

The editor's computed baseline cache is keyed by active template. Capturing defaults temporarily removes the override stylesheet and reads the active template's light/dark CSS. **Reset to template** means clearing overrides, not replacing them with hard-coded Default values. Appearance preference (light/dark/system) remains independent.

Token preferences are browser/origin-local, as in the existing implementation; they are not database-backed user profiles. Accounts sharing one browser/origin also share that storage.

## File persistence, conflicts and deployment

`TemplateSettings` stores `{template, updated_at, updated_by}` in `storage/app/template.json` by default. No template tables, migrations, or database cache are introduced. `Cache::store(...)->rememberForever` caches the validated record; writes forget the cache. Missing/corrupt/removed slugs fall back to `default`; cached removed slugs are rechecked against the current whitelist. External file edits require clearing the configured cache.

Reads take a shared file lock; writes take an exclusive lock on the same lock file. A temporary file is written in the destination directory and renamed while holding the lock. Readers cannot cache a stale value between rename and invalidation. Temporary files are removed on failure. The UI sends the `updated_at` revision it last read. A stale second writer receives a validation error and cannot overwrite the first writer's selection. The winner is shared on the response so the second user can review it and retry.

Configuration:

```dotenv
TEMPLATE_SETTINGS_DISK=templates
TEMPLATE_CACHE_STORE=file
```

The `templates` disk is defined in `config/filesystems.php`, points to `storage/app`, and is private. To use another location, define a local/shared filesystem disk there and select its name. S3/object-storage disks are rejected: they cannot provide this required filesystem lock + atomic rename protocol. This is an explicit storage constraint, not a silent non-atomic fallback.

For multiple servers, use a persistent shared filesystem with working advisory locks/atomic rename, mounted at the same absolute path, plus a shared non-database cache (for example a shared file-cache path or Redis). Node-local files/caches will not propagate selections. Keep `template.json` and its directory writable by the PHP worker and persistent across releases. Deploy matching server config, client chunks, CSS, and SSR bundle together; clear Laravel config/routes/cache as appropriate and restart the SSR worker after deploy. Builds do not start the production SSR worker.

Existing open tabs see a new app-wide choice on their next Inertia visit or refresh; no polling or push service is added.

## Add a template

1. Copy `default/` to a new slug directory, change its definition metadata/slug, and implement the desired lazy layouts. Reuse shared primitives. Omit optional layouts/Kit entries to inherit Default.
2. Add `resources/css/templates/<slug>.css` with the complete light/dark token set and scoped skin rules. Add its import at the end of `app.css`. Check all `CONTRAST_PAIRS` against WCAG AA (4.5:1 for normal text).
3. Register the slug and preview data in `config/templates.php`. This is the only server whitelist/UI manifest; no second frontend slug list needs editing.
4. Review `/dev/templates` and the Appearance cards in both modes. Build client/SSR together. Unknown or mismatched directory slugs fail safely to Default.

TypeScript reports missing required slots and incompatible component props. It cannot check CSS contrast or metadata spelling.

## Add a slot or Kit component

- Add a generally useful slot to `OPTIONAL_SLOTS`; Default's complete layout record will fail compilation until its loader is added. Other templates inherit it automatically.
- For a required slot, add it to `REQUIRED_SLOTS`. The compiler reports every template missing a loader and the `slot()` page-component map must be updated. Choose required only when every design must decide its structure.
- Extend `SlotProps` only for shared semantic inputs. Do not add template-specific page props.
- Extend `Kit` for a genuinely different semantic structure. Default's full `kit: Kit` must implement it; other templates may override it or inherit the fallback.

## Add a page

Pages import `slot` and use `useTemplate().kit` for template-dependent semantics. They do not import concrete layouts or inspect template slugs.

```tsx
import { slot } from '@/templates/slot';
import { useTemplate } from '@/templates/provider';

export default function Reports() {
    const {
        kit: { PageHeader, PageSection, EmptyState },
    } = useTemplate();
    return (
        <PageSection>
            <PageHeader title="Reports" />
            <EmptyState title="No reports yet" />
        </PageSection>
    );
}
Reports.layout = slot('app');
```

Review checklist: inspect the page under all three templates; test narrow/mobile and desktop navigation; check keyboard/focus, validation, long content, light/dark mode, overlays and unsaved edits; review its relevant slot and Kit semantics in the gallery.

## Dev gallery

`/dev/templates` is registered only for `local`/`development` and requires authentication. It renders every slot for every registered template with sample Kit content. The gallery page starts with the Default root baseline so one app-wide skin cannot cascade into sibling preview wrappers; each wrapper has its own `data-template`. Default's wrapper restores the base tokens explicitly because Default intentionally inherits the base token palette. Portal content uses the root application's template when opened outside a scoped preview.

## Verification and limits

Default checkpoint: `npm run check` passed (format/lint plus 11 Node tests); `npm run types:check` passed; 7 PHP feature tests passed; client and SSR production builds passed. Tests cover gate denial, authenticated writes, invalid slug, missing/corrupt/removed settings, stale-writer conflict, Blade/Inertia attributes, Default slot preloading, missing chunk fallback, token slug persistence, global CSS behaviour and contrast.

Horizon and Atelier were added only after that checkpoint. Following the user's request, no additional design test suite is run for them; later verification is limited to formatting/lint, TypeScript and production compilation. Browser/manual verification of all pages, first paint across separate users, responsive states, dialogs, and hydration remains outstanding. The Default checkpoint confirms rendered structure and compiled behaviour, not a screenshot comparison.

Relevant API references: [installed Inertia v3 layout types](../../../node_modules/@inertiajs/core/types/layout.d.ts), [React createInertiaApp types](../../../node_modules/@inertiajs/react/types/createInertiaApp.d.ts), [Vite SSR bootstrap](../../../node_modules/@inertiajs/vite/dist/index.js), [Laravel cache](https://laravel.com/framework/docs/cache/config), [Laravel filesystem paths](https://laravel.com/framework/docs/13.x/filesystem).

## Changed file map

- Framework: `contract.ts`, `registry.ts`, `provider.tsx`, `slot.tsx`, `inertia.tsx`, `selector.tsx`, and each template's `index.ts`, `layouts/`, and `kit/`.
- Entries and pages: `resources/js/app.tsx`, new `resources/js/ssr.tsx`, all existing `resources/js/pages/**/*.tsx` for explicit `slot()` declarations, and new `pages/dev/templates.tsx`. Appearance uses the Kit PageHeader and adds TemplateSelector above ThemeEditor.
- Shared frontend: `components/heading.tsx`, `components/theme/theme-editor.tsx`, `components/theme/actions-bar.tsx`, `lib/theme/{types,storage,store,apply,presets}.ts`, `lib/settings-navigation.ts`, and `types/global.d.ts`.
- Styling: `resources/css/app.css` and `resources/css/templates/{default,horizon,atelier}.css`.
- Server: `app/Services/TemplateSettings.php`, `app/Http/Controllers/Settings/TemplateController.php`, `app/Http/Middleware/HandleInertiaRequests.php`, `app/Providers/AppServiceProvider.php`, `config/{templates,template-settings,filesystems}.php`, `routes/{web,settings}.php`, and `resources/views/app.blade.php`.
- Verification/docs/config: `tests/Feature/TemplateSettingsTest.php`, `tests/theme.test.mjs`, `.env.example`, `documentation/theming-and-customisation.md`, `PROJECT_TRACKER.md`, and this README. Wayfinder regenerates controller/route helpers for the new PUT and local gallery routes.
- Removed/moved wrappers: `layouts/app-layout.tsx`, `layouts/auth-layout.tsx`, `layouts/settings/layout.tsx`, `layouts/app/app-sidebar-layout.tsx`, `layouts/app/app-header-layout.tsx`, `layouts/auth/auth-simple-layout.tsx`, `layouts/auth/auth-card-layout.tsx`, `layouts/auth/auth-split-layout.tsx`, `components/app-sidebar.tsx`, and `components/app-sidebar-header.tsx`. Their active responsibilities now live under templates; no page imports these old paths.

## School dashboard redesign

Each template supplies the lazy `dashboard` slot. Shared school blocks, navigation and header remain token driven; shared shadcn primitives are reused. `school-workspace.css` contains responsive structure, with template-specific skin rules in each template stylesheet.

Dashboard figures, names, notices and collections are explicitly labelled preview data in `lib/school-dashboard.ts`; they are not live school records. Period/date and show-more controls operate on these fixtures. Replace fixtures with authorized server props when the modules exist.

`lib/school-navigation.ts` lists the 24 requested school modules, including nested Online Examinations. Filtering retains matching ancestors. Module leaves are disabled until real routes exist; Overview, Appearance and account links use existing routes. Custom Fields is listed once. No backend modules or new dependencies were added.
