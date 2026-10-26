import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ColorField } from './color-field';
import type {
    ColorToken,
    ThemeMode,
    TokenGroup as TokenGroupType,
} from '@/lib/theme/types';

interface TokenGroupProps {
    group: TokenGroupType;
    mode: ThemeMode;
    searchQuery: string;
    getTokenEffectiveValue: (token: ColorToken, mode?: ThemeMode) => string;
    getTokenDefaultValue: (token: ColorToken, mode?: ThemeMode) => string;
    isTokenModified: (token: ColorToken, mode?: ThemeMode) => boolean;
    onTokenChange: (
        token: ColorToken,
        value: string,
        isContinuous?: boolean,
    ) => void;
    onTokenReset: (token: ColorToken) => void;
    onStartDrag?: () => void;
    onEndDrag?: () => void;
    onFixContrast?: (fgToken: ColorToken, newForeground: string) => void;
}

export function TokenGroup({
    group,
    mode,
    searchQuery,
    getTokenEffectiveValue,
    getTokenDefaultValue,
    isTokenModified,
    onTokenChange,
    onTokenReset,
    onStartDrag,
    onEndDrag,
    onFixContrast,
}: TokenGroupProps) {
    const q = searchQuery.toLowerCase().trim();

    const filteredTokens = group.tokens.filter((t) => {
        if (!q) return true;
        return (
            t.label.toLowerCase().includes(q) ||
            t.token.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q)
        );
    });

    if (filteredTokens.length === 0) {
        return null;
    }

    const modifiedCount = group.tokens.filter((t) =>
        isTokenModified(t.token, mode),
    ).length;

    return (
        <AccordionItem value={group.id} className="border-border">
            <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex flex-1 items-center justify-between pr-3 text-left">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">
                                {group.label}
                            </span>
                            {modifiedCount > 0 && (
                                <Badge
                                    variant="secondary"
                                    className="h-5 px-1.5 font-mono text-[10px]"
                                >
                                    {modifiedCount} edited
                                </Badge>
                            )}
                        </div>
                        <p className="text-xs font-normal text-muted-foreground">
                            {group.description}
                        </p>
                    </div>
                </div>
            </AccordionTrigger>

            <AccordionContent className="px-4 pt-1 pb-4">
                <div className="grid grid-cols-1 gap-x-6 gap-y-1 @min-[36rem]:grid-cols-2">
                    {filteredTokens.map((meta) => {
                        const effectiveVal = getTokenEffectiveValue(
                            meta.token,
                            mode,
                        );
                        const defaultVal = getTokenDefaultValue(
                            meta.token,
                            mode,
                        );
                        const isMod = isTokenModified(meta.token, mode);
                        const pairVal = meta.contrastPair
                            ? getTokenEffectiveValue(meta.contrastPair, mode)
                            : undefined;

                        return (
                            <ColorField
                                key={meta.token}
                                metadata={meta}
                                effectiveValue={effectiveVal}
                                defaultValue={defaultVal}
                                isModified={isMod}
                                onChange={(val, isCont) =>
                                    onTokenChange(meta.token, val, isCont)
                                }
                                onReset={() => onTokenReset(meta.token)}
                                onStartDrag={onStartDrag}
                                onEndDrag={onEndDrag}
                                contrastPairValue={pairVal}
                                onFixContrast={
                                    onFixContrast
                                        ? (fixedVal) =>
                                              onFixContrast(
                                                  meta.token,
                                                  fixedVal,
                                              )
                                        : undefined
                                }
                            />
                        );
                    })}
                </div>
            </AccordionContent>
        </AccordionItem>
    );
}
