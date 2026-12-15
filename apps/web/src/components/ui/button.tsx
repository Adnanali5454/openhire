import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'text-[#001f24] hover:opacity-90',
        destructive: 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30',
        outline: 'border text-slate-300 hover:border-white/20 hover:text-white',
        secondary: 'text-slate-300 hover:text-white',
        ghost: 'text-slate-400 hover:text-white hover:bg-white/5',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-11 px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, style, ...props }, ref) => {
    const isDefault = !variant || variant === 'default';
    const isOutline = variant === 'outline';
    const isSecondary = variant === 'secondary';
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        style={{
          ...(isDefault ? { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)' } : {}),
          ...(isOutline ? { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' } : {}),
          ...(isSecondary ? { backgroundColor: 'rgba(255,255,255,0.05)' } : {}),
          ...style,
        }}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
