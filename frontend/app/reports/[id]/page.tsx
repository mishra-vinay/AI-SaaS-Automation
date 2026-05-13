"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { ReportsApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function ReportDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [emailOpen, setEmailOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm<{ sentTo: string; message?: string }>();
  const reportQuery = useQuery({ queryKey: ["report", params.id], queryFn: () => ReportsApi.get(params.id) });
  const report = reportQuery.data;

  const emailMutation = useMutation({
    mutationFn: (values: { sentTo: string; message?: string }) => ReportsApi.email(params.id, values),
    onSuccess: () => { reset(); setEmailOpen(false); queryClient.invalidateQueries({ queryKey: ["report", params.id] }); },
  });

  const deleteMutation = useMutation({
    mutationFn: () => ReportsApi.remove(params.id),
    onSuccess: () => router.push("/reports"),
  });

  if (!report) return <AppShell><Card>Loading report...</Card></AppShell>;

  return (
    <AppShell>
      <section className="grid gap-6">
        <div className="rounded-[32px] bg-night p-8 text-white shadow-soft">
          <p className="eyebrow text-white/70">Report details</p>
          <h1 className="mt-3 font-display text-5xl leading-none tracking-[-0.06em] md:text-7xl">{report.document?.fileName}</h1>
          <div className="mt-5 flex flex-wrap gap-2"><Badge tone={report.document?.status}>{report.document?.status}</Badge><Badge tone={report.sentiment}>{report.sentiment}</Badge><span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black">{formatDate(report.createdAt)}</span><span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black">{report.aiModel}</span></div>
          <div className="mt-6 flex flex-wrap gap-3"><Button variant="secondary" onClick={() => setEmailOpen(true)}>Send Report</Button><Button variant="danger" onClick={() => deleteMutation.mutate()}>Delete</Button></div>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Short summary</h2><p className="mt-3 leading-8 text-slate-600">{report.summaryShort}</p></Card>
          <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Detailed summary</h2><p className="mt-3 leading-8 text-slate-600">{report.summaryLong}</p></Card>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-5">
            <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Key insights</h2><ol className="mt-5 grid gap-3">{report.keyPoints.map((item, index) => <li key={item} className="rounded-2xl bg-white/65 p-4"><b>{index + 1}.</b> {item}</li>)}</ol></Card>
            <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Action items</h2><ul className="mt-5 grid gap-3">{report.actionItems.map((item) => <li key={item} className="rounded-2xl bg-white/65 p-4"><b>[ ]</b> {item}</li>)}</ul></Card>
          </div>
          <div className="grid gap-5">
            <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Recommended next steps</h2><ul className="mt-5 grid gap-3">{report.recommendedNextSteps.map((item) => <li key={item} className="rounded-2xl bg-white/65 p-4">{item}</li>)}</ul></Card>
            <Card><h2 className="font-display text-3xl tracking-[-0.05em]">Email logs</h2>{report.emailLogs?.length ? <ul className="mt-4 grid gap-3">{report.emailLogs.map((log) => <li key={log.id} className="rounded-2xl bg-white/65 p-4"><b>{log.sentTo}</b><br /><span className="text-sm text-slate-500">{log.status} - {formatDate(log.createdAt)}</span></li>)}</ul> : <p className="mt-3 text-slate-500">No email exports yet.</p>}</Card>
          </div>
        </div>
        {emailOpen && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-night/55 p-4 backdrop-blur">
            <form onSubmit={handleSubmit((values) => emailMutation.mutate(values))} className="glass-card w-full max-w-lg p-7">
              <h2 className="font-display text-4xl tracking-[-0.06em]">Send report</h2>
              <p className="mt-2 text-slate-500">SendGrid or SMTP is used when configured. Otherwise the backend records a drafted export log.</p>
              <div className="mt-5 grid gap-4"><Input type="email" placeholder="recipient@company.com" {...register("sentTo", { required: true })} /><Textarea placeholder="Optional message" {...register("message")} /></div>
              <div className="mt-5 flex gap-3"><Button disabled={emailMutation.isPending}>{emailMutation.isPending ? "Sending..." : "Send"}</Button><Button type="button" variant="secondary" onClick={() => setEmailOpen(false)}>Cancel</Button></div>
            </form>
          </div>
        )}
      </section>
    </AppShell>
  );
}
