export const COLOR_TOKENS = [
    'background',
    'foreground',
    'card',
    'card-foreground',
    'popover',
    'popover-foreground',
    'primary',
    'primary-foreground',
    'secondary',
    'secondary-foreground',
    'muted',
    'muted-foreground',
    'accent',
    'accent-foreground',
    'destructive',
    'destructive-foreground',
    'border',
    'input',
    'ring',
    'chart-1',
    'chart-2',
    'chart-3',
    'chart-4',
    'chart-5',
    'sidebar',
    'sidebar-foreground',
    'sidebar-primary',
    'sidebar-primary-foreground',
    'sidebar-accent',
    'sidebar-accent-foreground',
    'sidebar-border',
    'sidebar-ring',
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];

export type ThemeMode = 'light' | 'dark';

export type ColorOverrides = Partial<Record<ColorToken, string>>;

export interface FontOverrides {
    sans?: string;
    heading?: string;
}

export interface ThemeOverrides {
    template?: string;
    light: ColorOverrides;
    dark: ColorOverrides;
    radius?: string;
    fonts?: FontOverrides;
}

export interface ThemeStoragePayload {
    version: 1;
    template: string;
    updatedAt: number;
    light: ColorOverrides;
    dark: ColorOverrides;
    radius?: string;
    fonts?: FontOverrides;
}

export interface TokenMetadata {
    token: ColorToken;
    label: string;
    description: string;
    supportsAlpha: boolean;
    contrastPair?: ColorToken;
    isForeground?: boolean;
}

export interface TokenGroup {
    id: string;
    label: string;
    description: string;
    tokens: TokenMetadata[];
}

export interface ContrastPairInfo {
    id: string;
    label: string;
    backgroundToken: ColorToken;
    foregroundToken: ColorToken;
}
