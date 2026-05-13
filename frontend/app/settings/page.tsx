"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { AuthApi, DocumentsApi, ReportsApi } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

export default function SettingsPage() {
  const me = useQuery({ queryKey: ["me"], queryFn: AuthApi.me });
  const documents = useQuery({ queryKey: ["documents"], queryFn: DocumentsApi.list });
  const reports = useQuery({ queryKey: ["reports"], queryFn: () => ReportsApi.list() });
  const storageUsed = (documents.data || []).reduce((sum, doc) => sum + doc.fileSize, 0);

  return (
    <AppShell>
      <section className="grid gap-6">
        <div><p className="eyebrow">Settings</p><h1 className="display-title mt-2">Workspace profile and platform controls.</h1></div>
        <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
          <Card>
            <h2 className="font-display text-3xl tracking-[-0.05em]">Profile details</h2>
            <div className="mt-5 grid gap-4 text-sm">
              <div className="rounded-2xl bg-white/65 p-4"><b>Name</b><br />{me.data?.name}</div>
              <div className="rounded-2xl bg-white/65 p-4"><b>Email</b><br />{me.data?.email}</div>
              <div className="rounded-2xl bg-white/65 p-4"><b>Workspace</b><br />Production API edition</div>
            </div>
          </Card>
          <Card>
            <h2 className="font-display text-3xl tracking-[-0.05em]">Usage</h2>
            <div className="mt-5 grid gap-3">
              <div className="rounded-2xl bg-white/65 p-4"><b className="font-display text-4xl">{documents.data?.length || 0}</b><br /><span className="text-sm text-slate-500">Documents uploaded</span></div>
              <div className="rounded-2xl bg-white/65 p-4"><b className="font-display text-4xl">{reports.data?.length || 0}</b><br /><span className="text-sm text-slate-500">Reports generated</span></div>
              <div className="rounded-2xl bg-white/65 p-4"><b className="font-display text-4xl">{formatBytes(storageUsed)}</b><br /><span className="text-sm text-slate-500">Storage used</span></div>
            </div>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
