import type { ComponentType, ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types';

export const REQUIRED_SLOTS = ['app', 'auth', 'settings', 'public'] as const;
export const OPTIONAL_SLOTS = [
    'sidebar',
    'header',
    'settingsNav',
    'authCard',
    'dashboard',
] as const;
export const SLOT_NAMES = [...REQUIRED_SLOTS, ...OPTIONAL_SLOTS] as const;
export type RequiredSlot = (typeof REQUIRED_SLOTS)[number];
export type SlotName = (typeof SLOT_NAMES)[number];
export interface SlotProps {
    children?: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    title?: string;
    description?: string;
}
export type LayoutLoader = () => Promise<{ default: ComponentType<SlotProps> }>;
export type TemplateLayouts = Record<RequiredSlot, LayoutLoader> &
    Partial<Record<SlotName, LayoutLoader>>;
export interface PageHeaderProps {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
}
export interface Kit {
    PageHeader: ComponentType<PageHeaderProps>;
    PageSection: ComponentType<{ children?: ReactNode; title?: string }>;
    EmptyState: ComponentType<{ title: string; description?: string }>;
    StatCard: ComponentType<{
        title: string;
        value: string;
        description?: string;
    }>;
}
export interface TemplateManifest {
    slug: string;
    label: string;
    description: string;
    preview: { primary: string; background: string; accent: string };
}
export interface TemplateDefinition extends TemplateManifest {
    layouts: TemplateLayouts;
    kit?: Partial<Kit>;
    capabilities: { navigation: 'sidebar' | 'topbar' };
}
export interface LoadedTemplate extends Omit<
    TemplateDefinition,
    'layouts' | 'kit'
> {
    layouts: Record<SlotName, ComponentType<SlotProps>>;
    kit: Kit;
    loadError?: boolean;
}
export function defineTemplate<T extends TemplateDefinition>(template: T): T {
    return template;
}
