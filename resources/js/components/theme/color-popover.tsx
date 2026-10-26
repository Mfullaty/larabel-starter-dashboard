import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { formatOklch, hexToOklch, parseColor, toHex } from '@/lib/theme/color';

interface ColorPopoverProps {
    tokenLabel: string;
    tokenDescription?: string;
    value: string;
    defaultValue: string;
    supportsAlpha: boolean;
    onChange: (color: string, isContinuous?: boolean) => void;
    onReset: () => void;
    onStartDrag?: () => void;
    onEndDrag?: () => void;
    isModified?: boolean;
}

const QUICK_SWATCHES = [
    '#ffffff',
    '#000000',
    '#09090b',
    '#27272a',
    '#71717a',
    '#e4e4e7',
    '#3b82f6',
    '#10b981',
    '#8b5cf6',
    '#f43f5e',
    '#f59e0b',
    '#06b6d4',
];

export function ColorPopover({
    tokenLabel,
    tokenDescription,
    value,
    defaultValue,
    supportsAlpha,
    onChange,
    onReset,
    onStartDrag,
    onEndDrag,
    isModified = false,
}: ColorPopoverProps) {
    const parsed = parseColor(value) ||
        parseColor(defaultValue) || {
            l: 0.5,
            c: 0,
            h: 0,
        };

    const hasAlpha =
        supportsAlpha ||
        (typeof parsed.alpha === 'number' && parsed.alpha < 1) ||
        Boolean(parsed.hadPercentAlpha);

    const [hexInput, setHexInput] = useState(() => toHex(value));
    const [hexError, setHexError] = useState(false);

    const handleLChange = (vals: number[]) => {
        onStartDrag?.();
        const next = { ...parsed, l: vals[0] / 100 };
        const formatted = formatOklch(next);
        onChange(formatted, true);
        setHexInput(toHex(formatted));
    };

    const handleCChange = (vals: number[]) => {
        onStartDrag?.();
        const next = { ...parsed, c: vals[0] / 1000 };
        const formatted = formatOklch(next);
        onChange(formatted, true);
        setHexInput(toHex(formatted));
    };

    const handleHChange = (vals: number[]) => {
        onStartDrag?.();
        const next = { ...parsed, h: vals[0] };
        const formatted = formatOklch(next);
        onChange(formatted, true);
        setHexInput(toHex(formatted));
    };

    const handleAlphaChange = (vals: number[]) => {
        onStartDrag?.();
        const next = {
            ...parsed,
            alpha: vals[0] / 100,
            hadPercentAlpha: true,
        };
        const formatted = formatOklch(next);
        onChange(formatted, true);
        setHexInput(toHex(formatted));
    };

    const handleCommit = () => {
        onEndDrag?.();
    };

    const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        setHexInput(input);

        if (/^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(input)) {
            const formattedHex = input.startsWith('#') ? input : `#${input}`;
            const converted = hexToOklch(
                formattedHex,
                hasAlpha && parsed.alpha !== undefined
                    ? parsed.alpha
                    : undefined,
            );
            if (converted) {
                setHexError(false);
                onChange(converted, false);
            }
        } else {
            setHexError(true);
        }
    };

    const handleHexBlur = () => {
        setHexInput(toHex(value));
        setHexError(false);
    };

    const handleSwatchClick = (hex: string) => {
        const converted = hexToOklch(
            hex,
            hasAlpha && parsed.alpha !== undefined ? parsed.alpha : undefined,
        );
        if (converted) {
            setHexInput(hex);
            onChange(converted, false);
        }
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Open color picker for ${tokenLabel}`}
                    className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border shadow-xs transition hover:scale-105 hover:ring-2 hover:ring-ring/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    style={{
                        backgroundColor: value || defaultValue,
                    }}
                >
                    {/* Checkerboard underlay for transparent swatches */}
                    <span className="pointer-events-none absolute inset-0 -z-10 rounded-lg bg-[radial-gradient(var(--muted-foreground)_1px,transparent_1px)] [background-size:6px_6px]" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-80 space-y-4 p-4 shadow-xl"
                align="start"
                sideOffset={8}
            >
                <div className="flex items-center justify-between border-b pb-2">
                    <div>
                        <h2 className="text-sm font-semibold">{tokenLabel}</h2>
                        {tokenDescription && (
                            <p className="text-xs text-muted-foreground">
                                {tokenDescription}
                            </p>
                        )}
                    </div>

                    {isModified && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onReset}
                            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                            title="Reset to default"
                        >
                            <RotateCcw className="h-3 w-3" />
                            Reset
                        </Button>
                    )}
                </div>

                {/* Preview Swatch & Hex input */}
                <div className="flex items-center gap-3">
                    <div
                        className="relative h-10 w-12 shrink-0 rounded-lg border shadow-inner"
                        style={{ backgroundColor: value || defaultValue }}
                    />
                    <div className="flex-1 space-y-1">
                        <Label
                            htmlFor={`hex-${tokenLabel}`}
                            className="text-xs"
                        >
                            Hex Code
                        </Label>
                        <Input
                            id={`hex-${tokenLabel}`}
                            value={hexInput}
                            onChange={handleHexChange}
                            onBlur={handleHexBlur}
                            className={`h-8 font-mono text-xs ${
                                hexError
                                    ? 'border-destructive focus-visible:ring-destructive'
                                    : ''
                            }`}
                            placeholder="#000000"
                        />
                    </div>
                </div>

                {/* OKLCH Sliders */}
                <div className="space-y-3">
                    {/* Lightness */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                                Lightness (L)
                            </span>
                            <span className="font-mono">
                                {Math.round(parsed.l * 100)}%
                            </span>
                        </div>
                        <Slider
                            value={[Math.round(parsed.l * 100)]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={handleLChange}
                            onValueCommit={handleCommit}
                            className="py-1"
                        />
                    </div>

                    {/* Chroma */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                                Chroma (C)
                            </span>
                            <span className="font-mono">
                                {Math.round(parsed.c * 1000) / 1000}
                            </span>
                        </div>
                        <Slider
                            value={[Math.round(parsed.c * 1000)]}
                            min={0}
                            max={350}
                            step={2}
                            onValueChange={handleCChange}
                            onValueCommit={handleCommit}
                            className="py-1"
                        />
                    </div>

                    {/* Hue */}
                    <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                                Hue (H)
                            </span>
                            <span className="font-mono">
                                {Math.round(parsed.h)}°
                            </span>
                        </div>
                        <Slider
                            value={[Math.round(parsed.h)]}
                            min={0}
                            max={360}
                            step={1}
                            onValueChange={handleHChange}
                            onValueCommit={handleCommit}
                            className="py-1"
                        />
                    </div>

                    {/* Alpha slider (if supported or active) */}
                    {hasAlpha && (
                        <div className="space-y-1.5 border-t pt-2">
                            <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">
                                    Alpha (Opacity)
                                </span>
                                <span className="font-mono">
                                    {Math.round((parsed.alpha ?? 1) * 100)}%
                                </span>
                            </div>
                            <Slider
                                value={[Math.round((parsed.alpha ?? 1) * 100)]}
                                min={0}
                                max={100}
                                step={1}
                                onValueChange={handleAlphaChange}
                                onValueCommit={handleCommit}
                                className="py-1"
                            />
                        </div>
                    )}
                </div>

                {/* Quick Swatches */}
                <div className="space-y-1.5 border-t pt-2">
                    <span className="text-[11px] text-muted-foreground">
                        Quick Palette
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                        {QUICK_SWATCHES.map((swatchHex) => (
                            <button
                                key={swatchHex}
                                type="button"
                                onClick={() => handleSwatchClick(swatchHex)}
                                className="h-6 w-full rounded-sm border border-border shadow-xs transition hover:scale-110 hover:ring-1 hover:ring-primary focus-visible:outline-none"
                                style={{ backgroundColor: swatchHex }}
                                title={swatchHex}
                            />
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
