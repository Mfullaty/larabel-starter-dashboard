import type { ThemeOverrides } from './types';

export interface ThemePreset {
    id: string;
    label: string;
    description: string;
    preview: {
        primary: string;
        accent: string;
        background: string;
    };
    theme: ThemeOverrides;
}

export const THEME_PRESETS: ThemePreset[] = [
    {
        id: 'default',
        label: 'Default Olive',
        description:
            'Original theme configured in app.css with subtle warm tones',
        preview: {
            primary: 'oklch(0.228 0.013 107.4)',
            accent: 'oklch(0.966 0.005 106.5)',
            background: 'oklch(1 0 0)',
        },
        theme: {
            light: {},
            dark: {},
        },
    },
    {
        id: 'zinc',
        label: 'Zinc Slate',
        description: 'Clean monochrome neutrals with high-contrast elements',
        preview: {
            primary: 'oklch(0.205 0 0)',
            accent: 'oklch(0.92 0 0)',
            background: 'oklch(0.99 0 0)',
        },
        theme: {
            light: {
                primary: 'oklch(0.205 0 0)',
                'primary-foreground': 'oklch(0.985 0 0)',
                secondary: 'oklch(0.96 0 0)',
                'secondary-foreground': 'oklch(0.205 0 0)',
                accent: 'oklch(0.94 0 0)',
                'accent-foreground': 'oklch(0.205 0 0)',
                ring: 'oklch(0.55 0 0)',
            },
            dark: {
                primary: 'oklch(0.985 0 0)',
                'primary-foreground': 'oklch(0.145 0 0)',
                secondary: 'oklch(0.27 0 0)',
                'secondary-foreground': 'oklch(0.985 0 0)',
                accent: 'oklch(0.27 0 0)',
                'accent-foreground': 'oklch(0.985 0 0)',
                ring: 'oklch(0.65 0 0)',
            },
            radius: '0.5rem',
        },
    },
    {
        id: 'blue',
        label: 'Electric Blue',
        description:
            'Tech-forward vibrant sapphire with cool slate backgrounds',
        preview: {
            primary: 'oklch(0.55 0.22 255)',
            accent: 'oklch(0.93 0.05 250)',
            background: 'oklch(0.99 0.01 250)',
        },
        theme: {
            light: {
                primary: 'oklch(0.55 0.22 255)',
                'primary-foreground': 'oklch(0.99 0 0)',
                secondary: 'oklch(0.94 0.03 250)',
                'secondary-foreground': 'oklch(0.3 0.1 255)',
                accent: 'oklch(0.92 0.04 250)',
                'accent-foreground': 'oklch(0.25 0.1 255)',
                ring: 'oklch(0.6 0.2 255)',
            },
            dark: {
                primary: 'oklch(0.65 0.2 250)',
                'primary-foreground': 'oklch(0.15 0.05 255)',
                secondary: 'oklch(0.25 0.05 250)',
                'secondary-foreground': 'oklch(0.95 0.02 250)',
                accent: 'oklch(0.28 0.06 250)',
                'accent-foreground': 'oklch(0.98 0.01 250)',
                ring: 'oklch(0.65 0.2 250)',
            },
            radius: '0.625rem',
        },
    },
    {
        id: 'emerald',
        label: 'Emerald Mint',
        description: 'Organic botanical greens with fresh, energetic accents',
        preview: {
            primary: 'oklch(0.55 0.18 155)',
            accent: 'oklch(0.93 0.04 155)',
            background: 'oklch(0.99 0.01 155)',
        },
        theme: {
            light: {
                primary: 'oklch(0.52 0.17 155)',
                'primary-foreground': 'oklch(0.99 0 0)',
                secondary: 'oklch(0.94 0.03 155)',
                'secondary-foreground': 'oklch(0.25 0.1 155)',
                accent: 'oklch(0.92 0.04 155)',
                'accent-foreground': 'oklch(0.22 0.1 155)',
                ring: 'oklch(0.58 0.16 155)',
            },
            dark: {
                primary: 'oklch(0.68 0.18 155)',
                'primary-foreground': 'oklch(0.15 0.05 155)',
                secondary: 'oklch(0.26 0.05 155)',
                'secondary-foreground': 'oklch(0.96 0.02 155)',
                accent: 'oklch(0.29 0.06 155)',
                'accent-foreground': 'oklch(0.98 0.01 155)',
                ring: 'oklch(0.68 0.18 155)',
            },
            radius: '0.625rem',
        },
    },
    {
        id: 'violet',
        label: 'Vivid Violet',
        description:
            'Royal purple and luminous amethyst for creative interfaces',
        preview: {
            primary: 'oklch(0.55 0.24 295)',
            accent: 'oklch(0.94 0.04 295)',
            background: 'oklch(0.99 0.01 295)',
        },
        theme: {
            light: {
                primary: 'oklch(0.55 0.24 295)',
                'primary-foreground': 'oklch(0.99 0 0)',
                secondary: 'oklch(0.94 0.03 295)',
                'secondary-foreground': 'oklch(0.3 0.12 295)',
                accent: 'oklch(0.92 0.05 295)',
                'accent-foreground': 'oklch(0.25 0.12 295)',
                ring: 'oklch(0.62 0.22 295)',
            },
            dark: {
                primary: 'oklch(0.7 0.22 295)',
                'primary-foreground': 'oklch(0.16 0.06 295)',
                secondary: 'oklch(0.27 0.06 295)',
                'secondary-foreground': 'oklch(0.96 0.02 295)',
                accent: 'oklch(0.3 0.07 295)',
                'accent-foreground': 'oklch(0.98 0.01 295)',
                ring: 'oklch(0.7 0.22 295)',
            },
            radius: '0.75rem',
        },
    },
    {
        id: 'rose',
        label: 'Nordic Rose',
        description:
            'Warm berry and delicate rose highlights on subtle surfaces',
        preview: {
            primary: 'oklch(0.6 0.22 15)',
            accent: 'oklch(0.94 0.04 15)',
            background: 'oklch(0.99 0.01 15)',
        },
        theme: {
            light: {
                primary: 'oklch(0.58 0.22 15)',
                'primary-foreground': 'oklch(0.99 0 0)',
                secondary: 'oklch(0.95 0.03 15)',
                'secondary-foreground': 'oklch(0.3 0.1 15)',
                accent: 'oklch(0.93 0.04 15)',
                'accent-foreground': 'oklch(0.25 0.1 15)',
                ring: 'oklch(0.65 0.2 15)',
            },
            dark: {
                primary: 'oklch(0.72 0.2 15)',
                'primary-foreground': 'oklch(0.17 0.05 15)',
                secondary: 'oklch(0.27 0.05 15)',
                'secondary-foreground': 'oklch(0.97 0.02 15)',
                accent: 'oklch(0.3 0.06 15)',
                'accent-foreground': 'oklch(0.98 0.01 15)',
                ring: 'oklch(0.72 0.2 15)',
            },
            radius: '0.625rem',
        },
    },
    {
        id: 'amber',
        label: 'Warm Amber',
        description: 'Golden sunset tones and high-energy bronze accents',
        preview: {
            primary: 'oklch(0.62 0.19 65)',
            accent: 'oklch(0.94 0.04 65)',
            background: 'oklch(0.99 0.01 65)',
        },
        theme: {
            light: {
                primary: 'oklch(0.6 0.19 65)',
                'primary-foreground': 'oklch(0.99 0 0)',
                secondary: 'oklch(0.95 0.03 65)',
                'secondary-foreground': 'oklch(0.3 0.1 65)',
                accent: 'oklch(0.93 0.04 65)',
                'accent-foreground': 'oklch(0.25 0.1 65)',
                ring: 'oklch(0.65 0.18 65)',
            },
            dark: {
                primary: 'oklch(0.74 0.18 65)',
                'primary-foreground': 'oklch(0.18 0.05 65)',
                secondary: 'oklch(0.28 0.05 65)',
                'secondary-foreground': 'oklch(0.97 0.02 65)',
                accent: 'oklch(0.31 0.06 65)',
                'accent-foreground': 'oklch(0.98 0.01 65)',
                ring: 'oklch(0.74 0.18 65)',
            },
            radius: '0.5rem',
        },
    },
];
