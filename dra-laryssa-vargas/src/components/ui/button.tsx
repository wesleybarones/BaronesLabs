import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-7 font-sans text-[14px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-petroleo text-offwhite hover:bg-petroleo-escuro',
        outline: 'border border-petroleo/70 text-petroleo hover:bg-petroleo hover:text-offwhite',
        light: 'bg-offwhite text-petroleo hover:bg-white',
        whats: 'btn-whats font-semibold',
        outlineLight: 'border border-champagne text-offwhite hover:bg-offwhite hover:text-petroleo',
        link: 'min-h-11 rounded-none px-0 normal-case tracking-normal text-petroleo underline-offset-4 hover:underline',
      },
      size: {
        default: '',
        sm: 'min-h-11 px-5 text-[13px]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
