"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, FileText, LogOut, Settings, UploadCloud } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthApi } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/upload", label: "Upload Document", icon: UploadCloud },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const token = typeof window !== "undefined" ? getToken() : null;
  const { data: user, isLoading, isError } = useQuery({ queryKey: ["me"], queryFn: AuthApi.me, enabled: Boolean(token), retry: false });

  useEffect(() => {
    if (!token || isError) router.replace("/login");
  }, [token, isError, router]);

  if (!token || isLoading) return <div className="grid min-h-screen place-items-center text-sm font-bold text-slate-500">Loading secure workspace...</div>;

  return (
    <div className="relative z-10 grid min-h-screen lg:grid-cols-[292px_1fr]">
      <aside className="hidden min-h-screen bg-night p-6 text-white lg:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3 text-lg font-black">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-teal to-clay">DI</span>
          DocuInsight AI
        </Link>
        <nav className="grid gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href === "/reports" && pathname.startsWith("/reports/"));
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-extrabold transition ${active ? "bg-white/12 text-white" : "text-white/65 hover:bg-white/10 hover:text-white"}`}>
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-10 rounded-3xl border border-white/10 bg-white/10 p-5">
          <b>Production API edition</b>
          <p className="mt-2 text-sm leading-6 text-white/65">Next.js talks to NestJS, PostgreSQL, Prisma, BullMQ, Redis, OpenAI, and SMTP.</p>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-black/10 bg-[#fffdf8]/75 p-3 shadow-soft backdrop-blur-xl">
          <div className="px-3">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-teal">Workspace</p>
            <p className="font-black">{user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/upload" className="rounded-full bg-night px-5 py-3 text-sm font-black text-white">New report</Link>
            <Button variant="secondary" onClick={() => { clearToken(); router.replace("/login"); }}>
              <LogOut size={16} /> Logout
            </Button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
