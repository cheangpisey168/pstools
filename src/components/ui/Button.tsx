import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-all duration-150 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-hover)] shadow-xs',
        secondary:
          'bg-[var(--surface)] text-[var(--heading)] border border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]',
        ghost: 'bg-transparent text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)]',
        danger: 'bg-[var(--danger-soft)] text-[var(--danger)] border border-transparent hover:border-[var(--danger)]'
      },
      size: {
        sm: 'min-h-[40px] px-3.5 py-2 text-sm',
        md: 'min-h-[44px] px-5 py-2.5 text-[15px]',
        lg: 'min-h-[48px] px-6 py-3 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-2'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);

Button.displayName = 'Button';
