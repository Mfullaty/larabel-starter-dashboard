import { useTemplate } from '@/templates/provider';
import type { PageHeaderProps } from '@/templates/contract';
export default function Heading(props: PageHeaderProps) {
    const {
        kit: { PageHeader },
    } = useTemplate();
    return <PageHeader {...props} />;
}
