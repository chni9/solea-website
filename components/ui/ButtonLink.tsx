import type {ComponentProps} from "react";
import {Link} from "@/i18n/navigation";

const base =
  "btn-motion inline-flex min-h-11 items-center justify-center rounded-md px-7 font-label text-[0.8rem] font-semibold uppercase tracking-[0.12em] transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]";

export const buttonClass = {
  solid: `${base} bg-action text-white hover:bg-brand`,
  outlineLight: `${base} border border-white/85 text-white hover:bg-white/12`,
  outlineDark: `${base} border border-action text-action hover:bg-action hover:text-white`,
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
