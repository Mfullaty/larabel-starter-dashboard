import { TemplateSlot } from '@/templates/slot';
import type { SlotProps } from '@/templates/contract';

export default function AuthLayout(props: SlotProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
            <TemplateSlot {...props} name="authCard" />
        </div>
    );
}
