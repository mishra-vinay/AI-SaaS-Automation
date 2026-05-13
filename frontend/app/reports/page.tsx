"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { ReportsApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function ReportsPage() {
  const [filters, setFilters] = useState({ search: "", status: "", sentiment: "", sort: "newest" });
  const query = useQuery({ queryKey: ["reports", filters], queryFn: () => ReportsApi.list(filters) });
  const reports = query.data || [];

  return (
    <AppShell>
      <section className="grid gap-6">
        <div>
          <p className="eyebrow">Report history</p>
          <h1 className="display-title mt-2">Searchable document intelligence archive.</h1>
        </div>
        <Card>
          <div className="mb-5 grid gap-3 md:grid-cols-[1fr_170px_170px_170px]">
            <Input placeholder="Search reports" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
            <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option><option value="completed">Completed</option><option value="processing">Processing</option><option value="failed">Failed</option></Select>
            <Select value={filters.sentiment} onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}><option value="">All sentiment</option><option value="positive">Positive</option><option value="neutral">Neutral</option><option value="negative">Negative</option></Select>
            <Select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></Select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="text-xs uppercase tracking-widest text-slate-500"><tr><th className="py-3">Document</th><th>Summary Preview</th><th>Status</th><th>Sentiment</th><th>Created</th><th>Action</th></tr></thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-t border-black/10">
                    <td className="py-4 font-bold">{report.document?.fileName}</td>
                    <td className="max-w-md text-slate-600">{report.summaryShort}</td>
                    <td><Badge tone={report.document?.status}>{report.document?.status}</Badge></td>
                    <td><Badge tone={report.sentiment}>{report.sentiment}</Badge></td>
                    <td>{formatDate(report.createdAt)}</td>
                    <td><Link href={`/reports/${report.id}`} className="font-black text-teal">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!reports.length && <p className="py-10 text-center text-slate-500">No reports found. Upload a readable PDF to generate your first report.</p>}
          </div>
        </Card>
      </section>
    </AppShell>
  );
}
