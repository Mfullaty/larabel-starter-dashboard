import { useEffect, useSyncExternalStore } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const FULLSCREEN_STORAGE_KEY = 'app-fullscreen';
const RESTORE_TOAST_ID = 'restore-fullscreen';
let restoreOffered = false;
let transitionPending = false;

function isFullscreen(): boolean {
    return (
        typeof document !== 'undefined' &&
        document.fullscreenElement === document.documentElement
    );
}

function subscribe(callback: () => void): () => void {
    document.addEventListener('fullscreenchange', callback);
    return () => document.removeEventListener('fullscreenchange', callback);
}

async function toggleFullscreen(): Promise<void> {
    if (transitionPending) return;
    transitionPending = true;

    try {
        const entering = !isFullscreen();
        if (entering) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }

        // Browser exits and reloads must not erase the user's saved preference.
        try {
            localStorage.setItem(FULLSCREEN_STORAGE_KEY, String(entering));
        } catch {
            // Full screen still works when browser storage is unavailable.
        }
        toast.dismiss(RESTORE_TOAST_ID);
    } catch {
        toast.error('Full screen is not available in this browser.');
    } finally {
        transitionPending = false;
    }
}

interface AppFullScreenButtonProps {
    singleButton?: boolean;
}

export function AppFullScreenButton({
    singleButton = false,
}: AppFullScreenButtonProps) {
    const active = useSyncExternalStore(subscribe, isFullscreen, () => false);

    useEffect(() => {
        if (restoreOffered || isFullscreen()) return;
        try {
            if (localStorage.getItem(FULLSCREEN_STORAGE_KEY) !== 'true') return;
        } catch {
            return;
        }

        // Native full screen requires a user gesture after a page reload.
        restoreOffered = true;
        toast.info('Full screen was enabled. Resume when you are ready.', {
            id: RESTORE_TOAST_ID,
            duration: Infinity,
            closeButton: true,
            action: {
                label: 'Resume full screen',
                onClick: () => {
                    if (!isFullscreen()) void toggleFullscreen();
                },
            },
        });
    }, []);

    const label = active ? 'Exit full screen' : 'Enter full screen';

    return (
        <Button
            type="button"
            variant={singleButton ? 'ghost' : 'outline'}
            size={singleButton ? 'icon' : 'sm'}
            onClick={() => void toggleFullscreen()}
            aria-pressed={active}
            aria-label={label}
            title={label}
        >
            {active ? (
                <Minimize className="size-4" />
            ) : (
                <Maximize className="size-4" />
            )}
            {!singleButton && (active ? 'Exit full screen' : 'Full screen')}
        </Button>
    );
}
