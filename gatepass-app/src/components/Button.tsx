"use client";
import { ButtonHTMLAttributes } from "react";
import { C } from "@/lib/tokens";

type Variant = "solid" | "outline" | "ghost" | "dark";

export function Button({
  variant = "solid",
  className = "",
  style = {},
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base =
    "inline-flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider font-semibold px-4 py-2.5 rounded-full transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] whitespace-nowrap";

  const variants: Record<Variant, React.CSSProperties> = {
    solid: { background: C.brandRed, color: C.white, boxShadow: "0 4px 14px rgba(224,54,45,0.35)" },
    outline: { background: C.white, color: C.brandRed, border: `1.5px solid ${C.brandRed}` },
    ghost: { background: "transparent", color: "#B9BEC4", border: `1px solid ${C.line}` },
    dark: { background: C.ink, color: C.white },
  };

  return (
    <button
      className={`${base} ${className}`}
      style={{ ...variants[variant], ...(style as any) }}
      {...props}
    >
      {children}
    </button>
  );
}
