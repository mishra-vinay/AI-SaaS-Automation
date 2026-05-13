import { cn } from "@/lib/utils";

const colors: Record<string, string> = {
  completed: "bg-emerald-100 text-emerald-800",
  processing: "bg-amber-100 text-amber-800",
  uploaded: "bg-sky-100 text-sky-800",
  failed: "bg-rose-100 text-rose-800",
  positive: "bg-emerald-100 text-emerald-800",
  neutral: "bg-amber-100 text-amber-800",
  negative: "bg-rose-100 text-rose-800",
};

export function Badge({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-black capitalize", colors[tone || String(children)] || "bg-slate-100 text-slate-700")}>{children}</span>;
}
