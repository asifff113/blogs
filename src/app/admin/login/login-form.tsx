"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { Button, Field, Input } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <Field label="Email">
        <Input name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      {state && !state.ok ? <p className="text-sm text-red-600" role="alert">{state.message}</p> : null}
      <Button disabled={pending} className="w-full">{pending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
