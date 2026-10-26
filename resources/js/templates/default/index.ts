import {
    defineTemplate,
    type TemplateLayouts,
    type SlotName,
    type LayoutLoader,
} from '../contract';
import { kit } from './kit';

export default defineTemplate({
    slug: 'default',
    label: 'Olive Grove',
    description: 'An icon rail, central school overview and activity column.',
    preview: {
        primary: 'oklch(0.228 0.013 107.4)',
        background: 'oklch(1 0 0)',
        accent: 'oklch(0.966 0.005 106.5)',
    },
    layouts: {
        app: () => import('./layouts/app'),
        dashboard: () => import('./dashboard'),
        auth: () => import('./layouts/auth'),
        settings: () => import('./layouts/settings'),
        public: () => import('./layouts/public'),
        sidebar: () => import('./layouts/sidebar'),
        header: () => import('./layouts/header'),
        settingsNav: () => import('./layouts/settings-nav'),
        authCard: () => import('./layouts/auth-card'),
    } satisfies TemplateLayouts & Record<SlotName, LayoutLoader>,
    kit,
    capabilities: { navigation: 'sidebar' },
});
