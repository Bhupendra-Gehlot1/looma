import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * NeoPOP's elevated button: a flat face on two angled edge planes, one down
 * the right and one along the bottom, each a different shade so the block
 * reads as lit from the top left. The planes are `::before`/`::after` (see
 * `.pop-elevated` in styles.css) rather than a box-shadow, because only real
 * polygons give the diagonal corners that make it look solid.
 *
 * Pressing slides the face into the edges' place. Only the variants that
 * commit something are elevated; the rest stay flat, so a toolbar has one
 * raised thing in it, not five.
 */
const buttonVariants = cva(
  // Shared: focus ring, disabled state, and icon sizing so `<Button><Plus/>New</Button>`
  // needs no per-call icon classes. Arrows nudge right on hover, as they do on
  // NeoPOP's list rows.
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-sm font-bold tracking-pop transition-[transform,background-color,border-color,color] duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0 [&_.lucide-arrow-right]:transition-transform hover:[&_.lucide-arrow-right]:translate-x-0.5',
  {
    variants: {
      variant: {
        // Pop-black face, graphite edges.
        default:
          'pop-elevated disabled:bg-foreground/[0.07] disabled:text-foreground/35 disabled:opacity-100 bg-primary text-primary-foreground [--edge-b:#5c5c5c] [--edge-r:#3d3d3d]',
        // NeoPOP's white CTA, for dark surfaces: grey edges, as in CRED cash.
        inverse:
          'pop-elevated disabled:bg-foreground/[0.07] disabled:text-foreground/35 disabled:opacity-100 bg-white text-foreground [--edge-b:#8a8a8a] [--edge-r:#5c5c5c]',
        destructive:
          'pop-elevated disabled:bg-foreground/[0.07] disabled:text-foreground/35 disabled:opacity-100 bg-destructive text-destructive-foreground [--edge-b:#b8392a] [--edge-r:#8f2c20]',
        // Flat from here down.
        outline:
          'border border-foreground/15 bg-card text-foreground hover:border-foreground/30 hover:bg-background',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-foreground/10',
        ghost: 'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground',
        link: 'text-info underline decoration-info/30 underline-offset-4 hover:decoration-info',
      },
      size: {
        default: 'h-10 px-5',
        sm: 'h-8 px-3.5 text-xs',
        lg: 'h-12 px-7',
        icon: 'size-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Render the child element instead of a `<button>` — for a styled `<Link>`. */
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = 'button', ...props }, ref) => {
    const Component = asChild ? Slot : 'button';
    return (
      <Component
        ref={ref}
        // Default to `type="button"`. shadcn's own version does not, and the
        // omission means any button inside the editor form submits it by
        // accident — which here would fire a save.
        {...(asChild ? {} : { type })}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
