import { ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function ApplicationLogo({
    className,
    alt = 'Athlete DPA Logo',
    src = '/assets/images/dpa-logo.png',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src={src}
            alt={alt}
            className={cn('h-8 w-auto object-contain select-none shrink-0', className)}
            {...props}
        />
    );
}
