import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { DEFAULT_RADIUS } from '@/lib/theme/tokens';

interface RadiusControlProps {
    value: string;
    defaultValue?: string;
    isModified: boolean;
    onChange: (radius: string, isContinuous?: boolean) => void;
    onReset: () => void;
    onStartDrag?: () => void;
    onEndDrag?: () => void;
}

function parseRem(val: string): number {
    const match = val.match(/^([\d.]+)rem$/i);
    if (match) {
        return parseFloat(match[1]);
    }
    const pxMatch = val.match(/^([\d.]+)px$/i);
    if (pxMatch) {
        return parseFloat(pxMatch[1]) / 16;
    }
    return 0.625;
}

export function RadiusControl({
    value,
    defaultValue = DEFAULT_RADIUS,
    isModified,
    onChange,
    onReset,
    onStartDrag,
    onEndDrag,
}: RadiusControlProps) {
    const currentRem = parseRem(value || defaultValue);
    const approxPx = Math.round(currentRem * 16);

    const handleSliderChange = (vals: number[]) => {
        onStartDrag?.();
        const rem = vals[0] / 1000;
        const formatted = `${rem}rem`;
        onChange(formatted, true);
    };

    const handleCommit = () => {
        onEndDrag?.();
    };

    return (
        <div className="space-y-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-xs">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">
                        Border Radius (Shape)
                    </Label>
                    {isModified && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-primary/20" />
                            </TooltipTrigger>
                            <TooltipContent side="top">
                                <p className="text-xs">
                                    Modified from app.css default
                                </p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                        {currentRem}rem ({approxPx}px)
                    </span>
                    {isModified && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={onReset}
                                    className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                                    title="Reset radius to default"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                                <p className="text-xs">
                                    Reset radius to {defaultValue}
                                </p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>
            </div>

            <Slider
                value={[Math.round(currentRem * 1000)]}
                min={0}
                max={1500}
                step={31.25} // approx 0.5px
                onValueChange={handleSliderChange}
                onValueCommit={handleCommit}
                className="py-1"
            />

            {/* Live Sample Shapes */}
            <div className="grid grid-cols-4 gap-2 pt-1 text-center text-[11px] text-muted-foreground">
                <div
                    className="flex h-12 flex-col items-center justify-center border border-border bg-muted/40 transition-all"
                    style={{ borderRadius: `calc(${currentRem}rem * 0.6)` }}
                >
                    <span>Small</span>
                    <span className="font-mono text-[9px]">--radius-sm</span>
                </div>
                <div
                    className="flex h-12 flex-col items-center justify-center border border-border bg-muted/40 transition-all"
                    style={{ borderRadius: `calc(${currentRem}rem * 0.8)` }}
                >
                    <span>Medium</span>
                    <span className="font-mono text-[9px]">--radius-md</span>
                </div>
                <div
                    className="flex h-12 flex-col items-center justify-center border border-primary/30 bg-primary/10 font-medium text-primary transition-all"
                    style={{ borderRadius: `${currentRem}rem` }}
                >
                    <span>Base</span>
                    <span className="font-mono text-[9px]">--radius</span>
                </div>
                <div
                    className="flex h-12 flex-col items-center justify-center border border-border bg-muted/40 transition-all"
                    style={{ borderRadius: `calc(${currentRem}rem * 1.4)` }}
                >
                    <span>Large</span>
                    <span className="font-mono text-[9px]">--radius-xl</span>
                </div>
            </div>
        </div>
    );
}
