import { AlertTriangle, Check, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    getContrastRatio,
    getWcagScore,
    nudgeForegroundToPass,
} from '@/lib/theme/color';

interface ContrastBadgeProps {
    background: string;
    foreground: string;
    pairLabel?: string;
    onFix?: (newForeground: string) => void;
}

export function ContrastBadge({
    background,
    foreground,
    pairLabel,
    onFix,
}: ContrastBadgeProps) {
    if (!background || !foreground) {
        return null;
    }

    const ratio = getContrastRatio(background, foreground);
    const score = getWcagScore(ratio);

    const handleAutoFix = () => {
        if (!onFix) return;
        const fixed = nudgeForegroundToPass(background, foreground, 4.55);
        onFix(fixed);
    };

    return (
        <div className="flex items-center gap-1.5 text-xs">
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex cursor-help items-center gap-1">
                        <Badge
                            variant={score.aa ? 'secondary' : 'destructive'}
                            className="h-5 px-1.5 font-mono text-[10px]"
                        >
                            {ratio}:1
                        </Badge>

                        {score.aaa ? (
                            <span className="flex items-center text-[11px] font-semibold text-primary">
                                <Check className="mr-0.5 h-3 w-3" />
                                AAA
                            </span>
                        ) : score.aa ? (
                            <span className="flex items-center text-[11px] font-medium text-primary">
                                <Check className="mr-0.5 h-3 w-3" />
                                AA
                            </span>
                        ) : score.aaLarge ? (
                            <span className="flex items-center text-[11px] font-medium text-destructive">
                                <AlertTriangle className="mr-0.5 h-3 w-3" />
                                Large AA
                            </span>
                        ) : (
                            <span className="flex items-center text-[11px] font-medium text-destructive">
                                <AlertTriangle className="mr-0.5 h-3 w-3" />
                                Low Contrast
                            </span>
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs">
                    <p className="font-semibold">
                        {pairLabel || 'Contrast Ratio'}: {ratio}:1
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                        WCAG AA requires 4.5:1 for normal text (3:1 for large
                        text). WCAG AAA requires 7:1.
                    </p>
                </TooltipContent>
            </Tooltip>

            {!score.aa && onFix && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAutoFix}
                            className="h-6 gap-1 px-1.5 text-[11px] text-primary"
                        >
                            <Sparkles className="h-3 w-3" />
                            Fix
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                        <p>Auto-adjust lightness to meet WCAG AA (4.5:1)</p>
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
