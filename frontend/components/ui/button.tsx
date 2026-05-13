import * as React from "react";
import { cn } from "@/lib/utils";

export function Button({ className, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const variants = {
    primary: "bg-gradient-to-r from-night to-teal text-white shadow-soft hover:-translate-y-0.5",
    secondary: "border border-black/10 bg-white/70 text-ink hover:bg-white",
    danger: "bg-rose-600 text-white hover:-translate-y-0.5",
    ghost: "text-slate-600 hover:bg-black/5",
  };
  return <button className={cn("inline-flex min-h-11 items-center justify-center rounded-full px-5 font-extrabold transition disabled:opacity-50", variants[variant], className)} {...props} />;
}
