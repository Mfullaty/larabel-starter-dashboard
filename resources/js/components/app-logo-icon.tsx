import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon({
    className = '',
    alt = 'Logo',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/logo.png"
            alt={alt}
            className={`rounded-md object-contain ${className}`}
            {...props}
        />
    );
}
