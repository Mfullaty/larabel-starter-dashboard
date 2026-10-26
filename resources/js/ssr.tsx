import { createInertiaApp } from '@inertiajs/react';
import { resolvePage, withTemplate } from '@/templates/inertia';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
export default createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: resolvePage,
    withApp: withTemplate,
});
