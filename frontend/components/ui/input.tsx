import * as React from "react";
import { cn } from "@/lib/utils";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("min-h-12 w-full rounded-2xl border border-black/15 bg-[#fffdf8] px-4 outline-none transition focus:border-teal focus:ring-4 focus:ring-teal/10", props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("min-h-28 w-full rounded-2xl border border-black/15 bg-[#fffdf8] p-4 outline-none transition focus:border-teal focus:ring-4 focus:ring-teal/10", props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn("min-h-12 w-full rounded-2xl border border-black/15 bg-[#fffdf8] px-4 outline-none transition focus:border-teal focus:ring-4 focus:ring-teal/10", props.className)} />;
}
