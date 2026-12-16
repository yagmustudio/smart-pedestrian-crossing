import type { ButtonHTMLAttributes, ReactNode } from "react";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { cn } from "@/lib/cn";

/**
 * Outlined control: 2 px radius, ≥ 44 px tall, border and background shift on
 * hover/focus. No accent fills; signal colours belong to lamps only.
 */
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-current/45 px-5 py-2 text-small font-semibold transition-[background-color,border-color,color] duration-200 ease-arrive hover:border-current hover:bg-current/8 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-current/45 disabled:hover:bg-transparent";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

export function Button({ className, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonClass, className)} {...props} />
  );
}

type LinkButtonProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function LinkButton({ href, children, className }: LinkButtonProps) {
  return (
    <TransitionLink href={href} className={cn(buttonClass, className)}>
      {children}
    </TransitionLink>
  );
}

/** Plain text link with the animated underline. */
export function TextLink({ href, children, className }: LinkButtonProps) {
  return (
    <TransitionLink
      href={href}
      className={cn("font-semibold link-underline", className)}
    >
      {children}
    </TransitionLink>
  );
}
