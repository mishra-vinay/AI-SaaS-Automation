"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthApi } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormValues = { email: string; password: string };

export default function LoginPage() {
  const router = useRouter();
  const { register, handleSubmit } = useForm<FormValues>({ defaultValues: { email: "", password: "" } });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(values: FormValues) {
    setError("");
    setBusy(true);
    try {
      const session = await AuthApi.login(values);
      setToken(session.token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative z-10 grid min-h-screen lg:grid-cols-[1.1fr_0.8fr]">
      <section className="m-5 hidden rounded-[36px] bg-night p-12 text-white shadow-soft lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3 font-black"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-teal to-clay">DI</span>DocuInsight AI</div>
        <div>
          <p className="eyebrow text-white/70">PDF to business intelligence</p>
          <h1 className="font-display text-7xl leading-[0.9] tracking-[-0.08em]">Turn dense PDFs into decision-ready work.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">Upload business documents and generate summaries, insights, action items, sentiment, and shareable reports in minutes.</p>
        </div>
      </section>
      <section className="grid place-items-center p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card w-full max-w-md p-8">
          <p className="eyebrow">Secure workspace</p>
          <h2 className="mt-2 font-display text-5xl tracking-[-0.06em]">Sign in</h2>
          <p className="mt-3 text-slate-500">Access your document queue, report history, and email exports.</p>
          <div className="mt-7 grid gap-4">
            <label className="grid gap-2 text-sm font-black">Email<Input type="email" {...register("email", { required: true })} placeholder="you@company.com" /></label>
            <label className="grid gap-2 text-sm font-black">Password<Input type="password" {...register("password", { required: true })} placeholder="Minimum 8 characters" /></label>
            {error && <p className="text-sm font-bold text-rose-600">{error}</p>}
            <Button disabled={busy} className="w-full">{busy ? "Signing in..." : "Sign in"}</Button>
          </div>
          <p className="mt-5 text-sm text-slate-500">No account? <Link href="/signup" className="font-black text-teal">Create workspace</Link></p>
        </form>
      </section>
    </main>
  );
}
