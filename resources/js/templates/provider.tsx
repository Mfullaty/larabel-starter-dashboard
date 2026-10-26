import { router } from '@inertiajs/react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from 'react';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { initThemeStore, themeStore } from '@/lib/theme/store';
import { getLoadedTemplate, loadTemplate } from './registry';
import type { LoadedTemplate, TemplateManifest } from './contract';

type TemplateContextValue = {
    template: LoadedTemplate;
    kit: LoadedTemplate['kit'];
    savedSlug: string;
    manifest: TemplateManifest[];
    canManage: boolean;
    loading: boolean;
    preview: (slug: string) => Promise<void>;
    discard: () => Promise<void>;
    synchronize: (slug: string, canManage: boolean) => void;
};
const TemplateContext = createContext<TemplateContextValue | null>(null);

function hasTokenOverrides() {
    const { draft } = themeStore.getSnapshot();
    return (
        Object.keys(draft.light).length > 0 ||
        Object.keys(draft.dark).length > 0 ||
        Boolean(draft.radius || draft.fonts?.sans || draft.fonts?.heading)
    );
}

export function TemplateProvider({
    initialTemplate,
    initialSlug = initialTemplate.slug,
    manifest = [],
    canManage = false,
    children,
}: {
    initialTemplate: LoadedTemplate;
    initialSlug?: string;
    manifest?: TemplateManifest[];
    canManage?: boolean;
    children: ReactNode;
}) {
    const [template, setTemplate] = useState(initialTemplate);
    const [savedSlug, setSavedSlug] = useState(initialSlug);
    const [loading, setLoading] = useState(false);
    const [mismatch, setMismatch] = useState<string | null>(null);
    const [permission, setPermission] = useState(canManage);
    const sequence = useRef(0);
    const savedSlugRef = useRef(initialSlug);
    useFlashToast();
    const tokenState = useSyncExternalStore(
        (listener) => themeStore.subscribe(listener),
        () => themeStore.getSnapshot(),
        () => themeStore.getServerSnapshot(),
    );
    useEffect(() => {
        if (
            !loading &&
            tokenState.initialized &&
            hasTokenOverrides() &&
            (tokenState.draft.template || 'default') !== template.slug
        ) {
            setMismatch(template.slug);
        }
    }, [loading, tokenState.initialized, tokenState.draft, template.slug]);

    const apply = useCallback((next: LoadedTemplate) => {
        document.documentElement.dataset.template = next.slug;
        initThemeStore(
            document.documentElement.classList.contains('dark')
                ? 'dark'
                : 'light',
        );
        if (
            hasTokenOverrides() &&
            (themeStore.getSnapshot().draft.template || 'default') !== next.slug
        ) {
            setMismatch(next.slug);
        } else {
            themeStore.attachTemplate(next.slug);
            setMismatch(null);
        }
        themeStore.rebaseTemplate();
        setTemplate(next);
        if (next.loadError)
            toast.error(
                'This design could not load. Showing Olive Grove instead.',
            );
    }, []);

    const synchronize = useCallback(
        (slug: string, allowed: boolean) => {
            if (slug === savedSlugRef.current) return;
            savedSlugRef.current = slug;
            ++sequence.current;
            setLoading(false);
            setSavedSlug(slug);
            setPermission(allowed);
            apply(getLoadedTemplate(slug));
        },
        [apply],
    );

    const preview = async (slug: string) => {
        if (!manifest.some((item) => item.slug === slug)) return;
        const request = ++sequence.current;
        setLoading(true);
        setTemplate(getLoadedTemplate('default'));
        try {
            const next = await loadTemplate(slug);
            if (request === sequence.current) apply(next);
        } finally {
            if (request === sequence.current) setLoading(false);
        }
    };

    useEffect(() => {
        apply(initialTemplate);
        // Visit resolution preloads both the requested design and its default fallback.
        return router.on('navigate', (event) => {
            const page = event.detail.page;
            const slug = (page.props.template as string) || 'default';
            ++sequence.current;
            setLoading(false);
            savedSlugRef.current = slug;
            setSavedSlug(slug);
            setPermission(Boolean(page.props.canManageTemplates));
            apply(getLoadedTemplate(slug));
        });
    }, [apply, initialTemplate]);

    useEffect(() => {
        const dirty = () =>
            template.slug !== savedSlug || themeStore.getSnapshot().isDirty;
        const unregister = router.on('before', (event) => {
            const path = event.detail.visit.url.pathname;
            if (
                path === '/settings/template' ||
                path === '/settings/appearance' ||
                !dirty()
            )
                return;
            if (
                !window.confirm(
                    'You have unsaved appearance changes. Leave and discard them?',
                )
            ) {
                event.preventDefault();
                return false;
            }
            themeStore.discard();
        });
        const beforeUnload = (event: BeforeUnloadEvent) => {
            if (!dirty()) return;
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', beforeUnload);
        return () => {
            unregister();
            window.removeEventListener('beforeunload', beforeUnload);
        };
    }, [savedSlug, template.slug]);

    const reconcile = (keep: boolean) => {
        if (!mismatch) return;
        if (keep) {
            themeStore.attachTemplate(mismatch);
            if (!themeStore.getSnapshot().isDirty) themeStore.save();
        } else {
            if (!themeStore.resetAndSave()) return;
            themeStore.attachTemplate(mismatch);
        }
        themeStore.rebaseTemplate();
        setMismatch(null);
    };

    return (
        <TemplateContext.Provider
            value={{
                template,
                kit: template.kit,
                savedSlug,
                manifest,
                canManage: permission,
                loading,
                preview,
                discard: () => preview(savedSlug),
                synchronize,
            }}
        >
            {children}
            <AlertDialog open={Boolean(mismatch)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            This design has different theme defaults
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Your colours, fonts, or radius were edited for
                            another template. Keep those overrides for this
                            design, or clear them and use its defaults? Unsaved
                            edits are included in this choice.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogAction
                            variant="outline"
                            onClick={() => reconcile(true)}
                        >
                            Keep overrides
                        </AlertDialogAction>
                        <AlertDialogAction onClick={() => reconcile(false)}>
                            Clear overrides
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </TemplateContext.Provider>
    );
}
export function useTemplate(): TemplateContextValue {
    const value = useContext(TemplateContext);
    if (!value) throw new Error('TemplateProvider is required');
    return value;
}

export function TemplateScope({
    template,
    children,
}: {
    template: LoadedTemplate;
    children: ReactNode;
}) {
    return (
        <TemplateContext.Provider
            value={{
                template,
                kit: template.kit,
                savedSlug: template.slug,
                manifest: [],
                canManage: false,
                loading: false,
                preview: async () => {},
                discard: async () => {},
                synchronize: () => {},
            }}
        >
            {children}
        </TemplateContext.Provider>
    );
}
