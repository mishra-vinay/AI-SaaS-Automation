"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DocumentsApi, ReportsApi } from "@/lib/api";
import { formatBytes, formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const documents = useQuery({ queryKey: ["documents"], queryFn: DocumentsApi.list });
  const reports = useQuery({ queryKey: ["reports"], queryFn: () => ReportsApi.list() });
  const docs = documents.data || [];
  const rows = reports.data || [];
  const metrics = {
    total: docs.length,
    generated: rows.length,
    processing: docs.filter((doc) => ["uploaded", "processing"].includes(doc.status)).length,
    failed: docs.filter((doc) => doc.status === "failed").length,
  };

  return (
    <AppShell>
      <section className="grid gap-6">
        <div className="glass-card overflow-hidden p-8">
          <p className="eyebrow">Command center</p>
          <h1 className="display-title mt-3 max-w-4xl">Document intelligence for teams that move fast.</h1>
          <p className="mt-5 max-w-2xl leading-8 text-slate-600">Upload business PDFs, process them through a NestJS queue, and convert raw documents into summaries, insights, action items, sentiment, and shareable reports.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/upload" className="rounded-full bg-night px-5 py-3 font-black text-white">Upload PDF</Link>
            <Link href="/reports" className="rounded-full border border-black/10 bg-white/70 px-5 py-3 font-black">View reports</Link>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <Metric label="Total Documents" value={metrics.total} />
          <Metric label="Reports Generated" value={metrics.generated} />
          <Metric label="Processing" value={metrics.processing} />
          <Metric label="Failed Reports" value={metrics.failed} />
        </div>
        <Card>
          <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-3xl tracking-[-0.05em]">Recent reports</h2><Link href="/reports" className="font-black text-teal">Open history</Link></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase tracking-widest text-slate-500"><tr><th className="py-3">Document</th><th>Status</th><th>Sentiment</th><th>Created</th><th>Action</th></tr></thead>
              <tbody>
                {rows.slice(0, 6).map((report) => (
                  <tr key={report.id} className="border-t border-black/10">
                    <td className="py-4"><b>{report.document?.fileName}</b><br /><span className="text-slate-500">{formatBytes(report.document?.fileSize || 0)}</span></td>
                    <td><Badge tone={report.document?.status}>{report.document?.status}</Badge></td>
                    <td><Badge tone={report.sentiment}>{report.sentiment}</Badge></td>
                    <td>{formatDate(report.createdAt)}</td>
                    <td><Link className="font-black text-teal" href={`/reports/${report.id}`}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="py-8 text-center text-slate-500">No reports yet. Upload your first PDF to generate AI insights.</p>}
          </div>
        </Card>
      </section>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <Card><p className="text-sm font-black text-slate-500">{label}</p><strong className="mt-3 block font-display text-5xl tracking-[-0.06em]">{value}</strong></Card>;
}
