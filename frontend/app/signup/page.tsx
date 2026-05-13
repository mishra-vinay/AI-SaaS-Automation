"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthApi } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormValues = { name: string; email: string; password: string };

export default function SignupPage() {
  const router = useRouter();
  const { register, handleSubmit } = useForm<FormValues>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(values: FormValues) {
    setError("");
    setBusy(true);
    try {
      const session = await AuthApi.signup(values);
      setToken(session.token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to create workspace.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative z-10 grid min-h-screen place-items-center p-5">
      <form onSubmit={handleSubmit(onSubmit)} className="glass-card w-full max-w-lg p-8">
        <p className="eyebrow">New workspace</p>
        <h1 className="mt-2 font-display text-5xl tracking-[-0.06em]">Create your DocuInsight workspace</h1>
        <p className="mt-3 text-slate-500">Transform business documents into structured summaries, insights, and action plans.</p>
        <div className="mt-7 grid gap-4">
          <label className="grid gap-2 text-sm font-black">Name<Input {...register("name", { required: true })} placeholder="Maya Chen" /></label>
          <label className="grid gap-2 text-sm font-black">Email<Input type="email" {...register("email", { required: true })} placeholder="you@company.com" /></label>
          <label className="grid gap-2 text-sm font-black">Password<Input type="password" {...register("password", { required: true, minLength: 8 })} /></label>
          {error && <p className="text-sm font-bold text-rose-600">{error}</p>}
          <Button disabled={busy}>{busy ? "Creating..." : "Create workspace"}</Button>
        </div>
        <p className="mt-5 text-sm text-slate-500">Already have an account? <Link href="/login" className="font-black text-teal">Sign in</Link></p>
      </form>
    </main>
  );
}
