import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { ColorPopover } from './color-popover';
import { ContrastBadge } from './contrast-badge';
import { isValidColor, normalizeToOklch } from '@/lib/theme/color';
import type { TokenMetadata } from '@/lib/theme/types';

interface ColorFieldProps {
    metadata: TokenMetadata;
    effectiveValue: string;
    defaultValue: string;
    isModified: boolean;
    onChange: (value: string, isContinuous?: boolean) => void;
    onReset: () => void;
    onStartDrag?: () => void;
    onEndDrag?: () => void;
    contrastPairValue?: string;
    onFixContrast?: (newForeground: string) => void;
}

export function ColorField({
    metadata,
    effectiveValue,
    defaultValue,
    isModified,
    onChange,
    onReset,
    onStartDrag,
    onEndDrag,
    contrastPairValue,
    onFixContrast,
}: ColorFieldProps) {
    const [inputValue, setInputValue] = useState(effectiveValue);
    const [hasError, setHasError] = useState(false);

    // Keep input in sync when effectiveValue changes externally
    useEffect(() => {
        setInputValue(effectiveValue);
        setHasError(false);
    }, [effectiveValue]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setInputValue(val);

        if (!val.trim()) {
            setHasError(false);
            return;
        }

        if (isValidColor(val)) {
            setHasError(false);
            const normalized = normalizeToOklch(val);
            if (normalized) {
                onChange(normalized, false);
            }
        } else {
            setHasError(true);
        }
    };

    const handleInputBlur = () => {
        if (hasError || !inputValue.trim()) {
            setInputValue(effectiveValue);
            setHasError(false);
        } else {
            const normalized = normalizeToOklch(inputValue);
            if (normalized) {
                setInputValue(normalized);
                onChange(normalized, false);
            } else {
                setInputValue(effectiveValue);
                setHasError(false);
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.currentTarget.blur();
        } else if (e.key === 'Escape') {
            setInputValue(effectiveValue);
            setHasError(false);
            e.currentTarget.blur();
        }
    };

    return (
        <div className="flex min-w-0 flex-col gap-1.5 py-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                    <Label
                        htmlFor={`token-${metadata.token}`}
                        className="cursor-pointer text-xs font-medium"
                    >
                        {metadata.label}
                    </Label>

                    {isModified && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-primary/20"
                                    aria-label="Modified"
                                />
                            </TooltipTrigger>
                            <TooltipContent side="top">
                                <p className="text-xs">
                                    Modified from app.css default
                                </p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>

                {/* Contrast indicator if paired */}
                {metadata.contrastPair && contrastPairValue && (
                    <ContrastBadge
                        background={
                            metadata.isForeground
                                ? contrastPairValue
                                : effectiveValue
                        }
                        foreground={
                            metadata.isForeground
                                ? effectiveValue
                                : contrastPairValue
                        }
                        pairLabel={`${metadata.label} Contrast`}
                        onFix={
                            metadata.isForeground ? onFixContrast : undefined
                        }
                    />
                )}
            </div>

            <div className="flex items-center gap-2">
                {/* Popover Swatch Trigger */}
                <ColorPopover
                    tokenLabel={metadata.label}
                    tokenDescription={metadata.description}
                    value={effectiveValue}
                    defaultValue={defaultValue}
                    supportsAlpha={metadata.supportsAlpha}
                    onChange={onChange}
                    onReset={onReset}
                    onStartDrag={onStartDrag}
                    onEndDrag={onEndDrag}
                    isModified={isModified}
                />

                {/* Direct Text Input */}
                <div className="relative min-w-0 flex-1">
                    <Input
                        id={`token-${metadata.token}`}
                        value={inputValue}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        onKeyDown={handleKeyDown}
                        className={`h-8 font-mono text-xs ${
                            hasError
                                ? 'border-destructive ring-destructive/30 focus-visible:ring-destructive'
                                : ''
                        }`}
                        placeholder={defaultValue || 'oklch(...) or #hex'}
                        aria-invalid={hasError}
                    />
                    {hasError && (
                        <span className="absolute -bottom-4 left-0 text-[10px] text-destructive">
                            Invalid color format
                        </span>
                    )}
                </div>

                {/* Reset Icon Button (visible only when modified) */}
                {isModified && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={onReset}
                                aria-label={`Reset ${metadata.label} to default`}
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                            <p className="text-xs">Reset to default</p>
                        </TooltipContent>
                    </Tooltip>
                )}
            </div>
        </div>
    );
}
