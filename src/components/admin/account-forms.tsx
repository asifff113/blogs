"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { createAdminUser, deleteAdminUser, updateAccount } from "@/app/admin/actions";
import { Button, Field, Input } from "./ui";

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateAccount, null);
  return (
    <form action={action} className="space-y-4 max-w-lg">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><Input name="name" defaultValue={name} /></Field>
        <Field label="Email (used to sign in)"><Input name="email" type="email" defaultValue={email} required /></Field>
      </div>
      <Field label="New password" hint="Leave empty to keep your current password. At least 8 characters.">
        <Input name="newPassword" type="password" autoComplete="new-password" />
      </Field>
      <Field label="Current password" hint="Required when changing your email or password.">
        <Input name="currentPassword" type="password" autoComplete="current-password" />
      </Field>
      <div className="flex items-center gap-3">
        <Button disabled={pending}>{pending ? "Saving…" : "Save account"}</Button>
        {state ? <span className={state.ok ? "text-sm text-emerald-700" : "text-sm text-red-600"}>{state.message}</span> : null}
      </div>
    </form>
  );
}

export function AddAdminForm() {
  const [state, action, pending] = useActionState(createAdminUser, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] items-end">
      <Field label="Name"><Input name="name" /></Field>
      <Field label="Email"><Input name="email" type="email" required /></Field>
      <Field label="Temporary password"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Button disabled={pending} variant="secondary">Add admin</Button>
      {state ? <p className={(state.ok ? "text-emerald-700" : "text-red-600") + " text-sm sm:col-span-4"}>{state.message}</p> : null}
    </form>
  );
}

export function RemoveAdminButton({ id, email }: { id: number; email: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        if (confirm(`Remove admin access for ${email}?`)) await deleteAdminUser(id);
      }}
      className="p-1.5 text-slate-400 hover:text-red-600"
      aria-label={`Remove ${email}`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
