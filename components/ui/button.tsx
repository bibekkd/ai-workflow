import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-accent px-5 py-3 text-accent-foreground shadow-[0_18px_45px_-22px_rgba(199,106,45,0.95)] hover:-translate-y-0.5 hover:bg-[rgb(181,92,33)]",
        secondary:
          "bg-secondary px-5 py-3 text-secondary-foreground shadow-[0_18px_45px_-22px_rgba(20,52,43,0.95)] hover:-translate-y-0.5 hover:bg-[rgb(17,44,36)]",
        outline:
          "border border-border bg-background/75 px-5 py-3 text-foreground hover:-translate-y-0.5 hover:bg-card",
        ghost: "px-4 py-2 text-foreground hover:bg-muted/85",
      },
      size: {
        default: "h-11",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? ("span" as const) : "button";

  if (asChild) {
    const child = React.Children.only(props.children) as React.ReactElement<React.HTMLAttributes<HTMLElement>>;

    return React.cloneElement(child, {
      className: cn(buttonVariants({ variant, size, className }), child.props.className),
    });
  }

  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
