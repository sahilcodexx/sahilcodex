import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';
import type { Button } from './button';

type LiftedButtonProps = React.ComponentPropsWithoutRef<typeof Button>;

export const liftedButtonSurface = 'rounded-xl border border-neutral-700 bg-linear-to-b from-neutral-600 via-neutral-700 to-neutral-800 text-neutral-50 shadow-[inset_0_1px_0_rgb(255_255_255/0.24),inset_0_-1px_0_rgb(0_0_0/0.15),0_2px_4px_rgb(0_0_0/0.14),0_6px_12px_-6px_rgb(0_0_0/0.24)] transition-[filter,box-shadow] duration-300 hover:brightness-110 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-neutral-700 active:brightness-95 dark:border-neutral-300 dark:from-neutral-50 dark:via-neutral-100 dark:to-neutral-200 dark:text-neutral-950 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_-1px_0_rgb(0_0_0/0.08),0_2px_4px_rgb(0_0_0/0.22),0_6px_12px_-6px_rgb(0_0_0/0.4)] dark:hover:brightness-105 dark:focus-visible:outline-neutral-300 motion-reduce:transition-none before:pointer-events-none before:absolute before:inset-[2px] before:rounded-[10px] before:border before:border-white/15 before:[mask-image:linear-gradient(to_bottom,#000,transparent)] dark:before:border-black/10';

const sizes = {
  default: 'h-10 px-4 py-2',
  sm: 'h-8 px-3 py-1',
  custom: 'h-8 px-3 py-1',
  lg: 'h-11 px-6 py-2',
  icon: 'size-9 p-0',
  'icon-sm': 'size-8 p-0',
  'icon-lg': 'size-10 p-0',
};

// Use for page-navigation actions and the call CTA. Keep utility controls,
// form controls, navbar controls, and component demos on their original styles.
const LiftedButton = React.forwardRef<HTMLButtonElement, LiftedButtonProps>(
  function LiftedButton({ asChild = false, className, type, size = 'default', variant = 'default', ...props }, ref) {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        {...(!asChild ? { type: type ?? 'button' } : {})}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(
          'group relative isolate inline-flex min-h-0 shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
          sizes[size],
          className,
          liftedButtonSurface,
          (size === 'sm' || size === 'custom' || size === 'icon-sm') && 'rounded-md before:rounded-[4px]',
          size === 'icon' && 'rounded-lg before:rounded-[6px]',
        )}
        {...props}
      />
    );
  },
);

export { LiftedButton };
export type { LiftedButtonProps };
