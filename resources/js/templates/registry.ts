import {
    SLOT_NAMES,
    type TemplateDefinition,
    type LoadedTemplate,
} from './contract';

const modules = import.meta.glob<{ default: TemplateDefinition }>(
    './*/index.ts',
);
const pending = new Map<string, Promise<LoadedTemplate>>();
const loaded = new Map<string, LoadedTemplate>();

export function getLoadedTemplate(slug: string): LoadedTemplate {
    const template = loaded.get(slug);
    if (!template) throw new Error(`Template was not preloaded: ${slug}`);
    return template;
}

export function loadTemplate(slug: string): Promise<LoadedTemplate> {
    const existing = pending.get(slug);
    if (existing) return existing;
    const promise = (async () => {
        try {
            const loader = modules[`./${slug}/index.ts`];
            if (!loader) throw new Error('Unknown template');
            const definition = (await loader()).default;
            if (definition.slug !== slug)
                throw new Error('Template slug does not match its directory');
            const fallback =
                slug === 'default' ? null : await loadTemplate('default');
            const entries = await Promise.all(
                SLOT_NAMES.map(async (name) => {
                    const layout = definition.layouts[name];
                    return [
                        name,
                        layout
                            ? (await layout()).default
                            : fallback?.layouts[name],
                    ] as const;
                }),
            );
            const template: LoadedTemplate = {
                ...definition,
                layouts: Object.fromEntries(
                    entries,
                ) as LoadedTemplate['layouts'],
                kit: {
                    ...fallback?.kit,
                    ...definition.kit,
                } as LoadedTemplate['kit'],
            };
            loaded.set(slug, template);
            return template;
        } catch (error) {
            if (slug === 'default') throw error;
            pending.delete(slug);
            const fallback = {
                ...(await loadTemplate('default')),
                loadError: true,
            };
            loaded.set(slug, fallback);
            return fallback;
        }
    })();
    pending.set(slug, promise);
    return promise;
}
