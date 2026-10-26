import type {
    ColorToken,
    ContrastPairInfo,
    TokenGroup,
    TokenMetadata,
} from './types';
export { COLOR_TOKENS } from './types';

export const TOKEN_GROUPS: TokenGroup[] = [
    {
        id: 'surface',
        label: 'Surfaces',
        description: 'Page backgrounds, cards, and modal popover surfaces',
        tokens: [
            {
                token: 'background',
                label: 'Background',
                description: 'Default page background',
                supportsAlpha: false,
                contrastPair: 'foreground',
            },
            {
                token: 'foreground',
                label: 'Foreground',
                description: 'Primary text and icon color',
                supportsAlpha: false,
                contrastPair: 'background',
                isForeground: true,
            },
            {
                token: 'card',
                label: 'Card',
                description: 'Card container background',
                supportsAlpha: false,
                contrastPair: 'card-foreground',
            },
            {
                token: 'card-foreground',
                label: 'Card Foreground',
                description: 'Text color inside cards',
                supportsAlpha: false,
                contrastPair: 'card',
                isForeground: true,
            },
            {
                token: 'popover',
                label: 'Popover',
                description:
                    'Dropdowns, menus, and popover container background',
                supportsAlpha: false,
                contrastPair: 'popover-foreground',
            },
            {
                token: 'popover-foreground',
                label: 'Popover Foreground',
                description: 'Text inside popovers and dropdowns',
                supportsAlpha: false,
                contrastPair: 'popover',
                isForeground: true,
            },
        ],
    },
    {
        id: 'brand',
        label: 'Brand & Actions',
        description:
            'Call to action buttons, selections, and interactive states',
        tokens: [
            {
                token: 'primary',
                label: 'Primary',
                description: 'Main brand actions and emphasized buttons',
                supportsAlpha: false,
                contrastPair: 'primary-foreground',
            },
            {
                token: 'primary-foreground',
                label: 'Primary Foreground',
                description: 'Text and icons placed over primary elements',
                supportsAlpha: false,
                contrastPair: 'primary',
                isForeground: true,
            },
            {
                token: 'secondary',
                label: 'Secondary',
                description: 'Secondary actions and subtle button backgrounds',
                supportsAlpha: false,
                contrastPair: 'secondary-foreground',
            },
            {
                token: 'secondary-foreground',
                label: 'Secondary Foreground',
                description: 'Text and icons placed over secondary elements',
                supportsAlpha: false,
                contrastPair: 'secondary',
                isForeground: true,
            },
            {
                token: 'accent',
                label: 'Accent',
                description: 'Hover highlights and selected item backgrounds',
                supportsAlpha: false,
                contrastPair: 'accent-foreground',
            },
            {
                token: 'accent-foreground',
                label: 'Accent Foreground',
                description: 'Text and icons placed over accent elements',
                supportsAlpha: false,
                contrastPair: 'accent',
                isForeground: true,
            },
        ],
    },
    {
        id: 'neutral',
        label: 'Neutral & Feedback',
        description: 'Muted text, subtle fills, and destructive warnings',
        tokens: [
            {
                token: 'muted',
                label: 'Muted',
                description:
                    'Subtle container fills, disabled tabs, and badges',
                supportsAlpha: false,
                contrastPair: 'muted-foreground',
            },
            {
                token: 'muted-foreground',
                label: 'Muted Foreground',
                description:
                    'De-emphasized text, helper notes, and placeholders',
                supportsAlpha: false,
                contrastPair: 'muted',
                isForeground: true,
            },
            {
                token: 'destructive',
                label: 'Destructive',
                description: 'Error states, delete actions, and danger badges',
                supportsAlpha: false,
                contrastPair: 'destructive-foreground',
            },
            {
                token: 'destructive-foreground',
                label: 'Destructive Foreground',
                description:
                    'Text and icons on destructive buttons and banners',
                supportsAlpha: false,
                contrastPair: 'destructive',
                isForeground: true,
            },
        ],
    },
    {
        id: 'borders',
        label: 'Borders & Focus',
        description: 'Component boundaries, input edges, and focus rings',
        tokens: [
            {
                token: 'border',
                label: 'Border',
                description: 'Standard card and container borders',
                supportsAlpha: true,
            },
            {
                token: 'input',
                label: 'Input Border',
                description: 'Form controls, inputs, selects, and checkboxes',
                supportsAlpha: true,
            },
            {
                token: 'ring',
                label: 'Focus Ring',
                description: 'Keyboard focus indicators and outline glows',
                supportsAlpha: true,
            },
        ],
    },
    {
        id: 'sidebar',
        label: 'Sidebar',
        description:
            'Navigation sidebar background, text, active items, and border',
        tokens: [
            {
                token: 'sidebar',
                label: 'Sidebar Background',
                description: 'Main navigation sidebar background fill',
                supportsAlpha: false,
                contrastPair: 'sidebar-foreground',
            },
            {
                token: 'sidebar-foreground',
                label: 'Sidebar Foreground',
                description: 'Sidebar typography and inactive icon colors',
                supportsAlpha: false,
                contrastPair: 'sidebar',
                isForeground: true,
            },
            {
                token: 'sidebar-primary',
                label: 'Sidebar Primary',
                description: 'Key action highlights inside the sidebar',
                supportsAlpha: false,
                contrastPair: 'sidebar-primary-foreground',
            },
            {
                token: 'sidebar-primary-foreground',
                label: 'Sidebar Primary Foreground',
                description: 'Text on sidebar primary buttons',
                supportsAlpha: false,
                contrastPair: 'sidebar-primary',
                isForeground: true,
            },
            {
                token: 'sidebar-accent',
                label: 'Sidebar Accent',
                description: 'Hover and active item backgrounds in sidebar',
                supportsAlpha: false,
                contrastPair: 'sidebar-accent-foreground',
            },
            {
                token: 'sidebar-accent-foreground',
                label: 'Sidebar Accent Foreground',
                description: 'Active item text inside sidebar',
                supportsAlpha: false,
                contrastPair: 'sidebar-accent',
                isForeground: true,
            },
            {
                token: 'sidebar-border',
                label: 'Sidebar Border',
                description: 'Sidebar divider border line',
                supportsAlpha: true,
            },
            {
                token: 'sidebar-ring',
                label: 'Sidebar Focus Ring',
                description: 'Focus outline on interactive sidebar elements',
                supportsAlpha: true,
            },
        ],
    },
    {
        id: 'charts',
        label: 'Charts & Visualization',
        description: 'Colors used for sequential data series and graphs',
        tokens: [
            {
                token: 'chart-1',
                label: 'Chart 1',
                description: 'Primary chart color series 1',
                supportsAlpha: false,
            },
            {
                token: 'chart-2',
                label: 'Chart 2',
                description: 'Chart series 2',
                supportsAlpha: false,
            },
            {
                token: 'chart-3',
                label: 'Chart 3',
                description: 'Chart series 3',
                supportsAlpha: false,
            },
            {
                token: 'chart-4',
                label: 'Chart 4',
                description: 'Chart series 4',
                supportsAlpha: false,
            },
            {
                token: 'chart-5',
                label: 'Chart 5',
                description: 'Chart series 5',
                supportsAlpha: false,
            },
        ],
    },
];

export const ALL_TOKEN_METADATA: Record<ColorToken, TokenMetadata> =
    TOKEN_GROUPS.flatMap((group) => group.tokens).reduce(
        (acc, meta) => {
            acc[meta.token] = meta;
            return acc;
        },
        {} as Record<ColorToken, TokenMetadata>,
    );

export const CONTRAST_PAIRS: ContrastPairInfo[] = [
    {
        id: 'surface',
        label: 'Surface (Background / Text)',
        backgroundToken: 'background',
        foregroundToken: 'foreground',
    },
    {
        id: 'card',
        label: 'Card (Card / Text)',
        backgroundToken: 'card',
        foregroundToken: 'card-foreground',
    },
    {
        id: 'popover',
        label: 'Popover (Popover / Text)',
        backgroundToken: 'popover',
        foregroundToken: 'popover-foreground',
    },
    {
        id: 'primary',
        label: 'Primary Button (Primary / Text)',
        backgroundToken: 'primary',
        foregroundToken: 'primary-foreground',
    },
    {
        id: 'secondary',
        label: 'Secondary Button (Secondary / Text)',
        backgroundToken: 'secondary',
        foregroundToken: 'secondary-foreground',
    },
    {
        id: 'accent',
        label: 'Accent Highlight (Accent / Text)',
        backgroundToken: 'accent',
        foregroundToken: 'accent-foreground',
    },
    {
        id: 'muted',
        label: 'Muted Element (Muted / Text)',
        backgroundToken: 'muted',
        foregroundToken: 'muted-foreground',
    },
    {
        id: 'destructive',
        label: 'Destructive (Danger / Text)',
        backgroundToken: 'destructive',
        foregroundToken: 'destructive-foreground',
    },
    {
        id: 'sidebar-surface',
        label: 'Sidebar (Surface / Text)',
        backgroundToken: 'sidebar',
        foregroundToken: 'sidebar-foreground',
    },
    {
        id: 'sidebar-primary',
        label: 'Sidebar Primary (Primary / Text)',
        backgroundToken: 'sidebar-primary',
        foregroundToken: 'sidebar-primary-foreground',
    },
    {
        id: 'sidebar-accent',
        label: 'Sidebar Accent (Active / Text)',
        backgroundToken: 'sidebar-accent',
        foregroundToken: 'sidebar-accent-foreground',
    },
];

export const FONT_OPTIONS = [
    {
        id: 'default',
        label: 'Inter Variable (Default)',
        value: "'Inter Variable', sans-serif",
    },
    {
        id: 'system-sans',
        label: 'System Sans',
        value: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    },
    {
        id: 'system-serif',
        label: 'System Serif',
        value: "Georgia, Cambria, 'Times New Roman', Times, serif",
    },
    {
        id: 'system-mono',
        label: 'System Mono',
        value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    },
];

export const DEFAULT_RADIUS = '0.625rem';
