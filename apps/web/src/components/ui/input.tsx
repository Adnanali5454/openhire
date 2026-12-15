import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, style, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-50 transition',
        className
      )}
      style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)', ...style }}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
