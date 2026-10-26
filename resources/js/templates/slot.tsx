import { useLayoutEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useTemplate } from './provider';
import type { SlotName, SlotProps, RequiredSlot } from './contract';

export function TemplateSlot({
    name,
    ...props
}: SlotProps & { name: SlotName }) {
    const { template, synchronize } = useTemplate();
    const { template: savedTemplate, canManageTemplates } = usePage().props;
    // The resolver has already loaded the new design; commit it before paint.
    useLayoutEffect(() => {
        synchronize(savedTemplate || 'default', Boolean(canManageTemplates));
    }, [savedTemplate, canManageTemplates, synchronize]);
    const Layout = template.layouts[name];
    return <Layout {...props} />;
}
function AppSlot(props: SlotProps) {
    return <TemplateSlot {...props} name="app" />;
}
function AuthSlot(props: SlotProps) {
    return <TemplateSlot {...props} name="auth" />;
}
function SettingsSlot(props: SlotProps) {
    return <TemplateSlot {...props} name="settings" />;
}
function PublicSlot(props: SlotProps) {
    return <TemplateSlot {...props} name="public" />;
}

const pageSlots = {
    app: AppSlot,
    auth: AuthSlot,
    settings: SettingsSlot,
    public: PublicSlot,
} satisfies Record<RequiredSlot, React.ComponentType<SlotProps>>;

// Stable component identities preserve Inertia layouts between visits.
export function slot(
    name: RequiredSlot,
    props: Omit<SlotProps, 'children'> = {},
) {
    return () =>
        name === 'settings'
            ? [
                  [AppSlot, props],
                  [SettingsSlot, props],
              ]
            : [[pageSlots[name], props]];
}
