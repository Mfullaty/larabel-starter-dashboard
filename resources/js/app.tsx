import { createInertiaApp } from '@inertiajs/react';
import { initializeTheme } from '@/hooks/use-appearance';
import { resolvePage, withTemplate } from '@/templates/inertia';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: resolvePage,
    strictMode: true,
    withApp: withTemplate,
    progress: { color: 'var(--primary)' },
});
initializeTheme();
