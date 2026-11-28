import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getConfig } from "@/lib/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  const cfg = await getConfig();
  return (
    <div className="min-h-screen bg-slate-50 grid place-items-center p-4 font-[Inter,system-ui,sans-serif]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto h-12 w-12 rounded-full bg-teal-700 text-white grid place-items-center font-semibold">
            {cfg.site.logoText || "A"}
          </div>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Sign in to the admin panel</h1>
          <p className="mt-1 text-sm text-slate-500">{cfg.site.name}</p>
        </div>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-600">← Back to the website</Link>
        </p>
      </div>
    </div>
  );
}
