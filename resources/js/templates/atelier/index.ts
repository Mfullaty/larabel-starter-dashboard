import { defineTemplate } from '../contract';
import { kit } from './kit';
export default defineTemplate({
    slug: 'atelier',
    label: 'Atelier',
    description:
        'A rounded school workspace with finance and admissions in focus.',
    preview: {
        primary: 'oklch(0.32 0.035 70)',
        background: 'oklch(0.98 0.008 85)',
        accent: 'oklch(0.9 0.04 70)',
    },
    layouts: {
        app: () => import('./layouts/app'),
        dashboard: () => import('./dashboard'),
        auth: () => import('./layouts/auth'),
        settings: () => import('./layouts/settings'),
        public: () => import('../default/layouts/public'),
        sidebar: () => import('./layouts/sidebar'),
        header: () => import('./layouts/header'),
        authCard: () => import('./layouts/auth-card'),
    },
    kit,
    capabilities: { navigation: 'sidebar' },
});
