import { defineTemplate } from '../contract';
import { kit } from './kit';
export default defineTemplate({
    slug: 'horizon',
    label: 'Horizon',
    description:
        'Expandable school navigation, learning cards and a school profile.',
    preview: {
        primary: 'oklch(0.43 0.14 255)',
        background: 'oklch(0.985 0.005 250)',
        accent: 'oklch(0.91 0.04 250)',
    },
    layouts: {
        app: () => import('./layouts/app'),
        dashboard: () => import('./dashboard'),
        auth: () => import('./layouts/auth'),
        settings: () => import('./layouts/settings'),
        public: () => import('../default/layouts/public'),
        header: () => import('./layouts/header'),
        sidebar: () => import('./layouts/sidebar'),
        settingsNav: () => import('./layouts/settings-nav'),
    },
    kit,
    capabilities: { navigation: 'sidebar' },
});
