"use client";

import { useMutation } from "@tanstack/react-query";
import { UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DocumentsApi } from "@/lib/api";
import { formatBytes } from "@/lib/utils";

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("Waiting for upload");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose a PDF first.");
      validate(file);
      setStage("Uploading document...");
      const doc = await DocumentsApi.upload(file, setProgress);
      setStage("Queued for background processing...");
      return pollStatus(doc.id);
    },
    onSuccess: (status) => {
      if (status.reportId) router.push(`/reports/${status.reportId}`);
    },
    onError: (err: any) => setError(err.response?.data?.message || err.message || "Upload failed."),
  });

  async function pollStatus(documentId: string): Promise<any> {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const status = await DocumentsApi.status(documentId);
      if (status.status === "processing") setStage("AI is analyzing your document...");
      if (status.status === "completed") {
        setStage("Report ready");
        setProgress(100);
        return status;
      }
      if (status.status === "failed") throw new Error(status.errorMessage || "We could not process this document. Please upload a readable PDF and try again.");
      await new Promise((resolve) => setTimeout(resolve, 2500));
    }
    throw new Error("Processing is still running. Check the reports page shortly.");
  }

  function select(nextFile?: File) {
    setError("");
    if (!nextFile) return;
    try {
      validate(nextFile);
      setFile(nextFile);
      setProgress(0);
      setStage("Ready to upload");
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <AppShell>
      <section className="grid gap-6">
        <div>
          <p className="eyebrow">Upload PDF</p>
          <h1 className="display-title mt-2">Convert a document into a structured business report.</h1>
          <p className="mt-4 max-w-3xl leading-8 text-slate-600">Files are sent to the NestJS API, stored locally for development, processed by BullMQ, extracted with pdf-parse, and analyzed with OpenAI when configured.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <Card className="p-4">
            <div
              className="grid min-h-[340px] cursor-pointer place-items-center rounded-[28px] border-2 border-dashed border-teal/35 bg-teal/5 p-8 text-center"
              onClick={() => inputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); select(event.dataTransfer.files[0]); }}
            >
              <input ref={inputRef} hidden type="file" accept="application/pdf,.pdf" onChange={(event) => select(event.target.files?.[0])} />
              <div>
                <div className="mx-auto grid h-20 w-20 place-items-center rounded-[28px] bg-gradient-to-br from-teal to-clay text-white"><UploadCloud /></div>
                <h2 className="mt-5 font-display text-4xl tracking-[-0.06em]">Drop a readable PDF here</h2>
                <p className="mt-3 text-slate-500">PDF only. Maximum size is 20MB. Scanned PDFs need OCR support.</p>
                {file && <p className="mt-5 rounded-2xl bg-white/70 p-4 text-left"><b>{file.name}</b><br /><span className="text-slate-500">{formatBytes(file.size)}</span></p>}
              </div>
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-gradient-to-r from-teal via-amber to-clay transition-all" style={{ width: `${progress}%` }} /></div>
            <div className="mt-2 flex justify-between text-sm font-bold text-slate-500"><span>{stage}</span><span>{progress}%</span></div>
            {error && <p className="mt-4 text-sm font-bold text-rose-600">{error}</p>}
            <div className="mt-5 flex gap-3"><Button disabled={!file || mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? "Processing..." : "Generate report"}</Button><Button variant="secondary" onClick={() => { setFile(null); setProgress(0); setStage("Waiting for upload"); }}>Clear</Button></div>
          </Card>
          <Card>
            <h2 className="font-display text-3xl tracking-[-0.05em]">Processing pipeline</h2>
            <div className="mt-5 grid gap-3 text-sm">
              {["Validate file", "Store document", "Queue background job", "Extract PDF text", "Analyze with OpenAI", "Save report"].map((item, index) => <div key={item} className="rounded-2xl bg-white/60 p-4"><b>{index + 1}. {item}</b></div>)}
            </div>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}

function validate(file: File) {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) throw new Error("Only PDF files are supported.");
  if (file.size <= 0) throw new Error("This PDF appears to be empty.");
  if (file.size > 20 * 1024 * 1024) throw new Error("PDF files must be 20MB or smaller.");
}
