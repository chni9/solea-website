import type {ComponentProps} from "react";
import {Link} from "@/i18n/navigation";

const base =
  "btn-motion inline-flex min-h-13 items-center justify-center rounded-md px-8 font-sans text-[1.0625rem] font-semibold transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]";

export const buttonClass = {
  solid: `${base} bg-brand text-white hover:bg-brand-deep`,
  light: `${base} bg-white text-brand hover:bg-brand-mist`,
  outlineLight: `${base} border border-white/85 text-white hover:bg-white/12`,
  outlineDark: `${base} border border-brand text-brand hover:bg-brand hover:text-white`,
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof buttonClass;
};

export function ButtonLink({
  variant = "solid",
  className = "",
  ...props
}: ButtonLinkProps) {
  return <Link className={`${buttonClass[variant]} ${className}`} {...props} />;
}
