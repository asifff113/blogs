"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { sendMessage, submitComment, subscribe, type FormState } from "@/app/actions";
import { cn } from "@/lib/utils";

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Status({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p role="status" className={cn("text-sm mt-3", state.ok ? "text-primary" : "text-red-700")}>
      {state.message}
    </p>
  );
}

export function NewsletterForm({ buttonLabel, compact = false }: { buttonLabel: string; compact?: boolean }) {
  const [state, action, pending] = useActionState(subscribe, null);
  if (state?.ok) return <Status state={state} />;
  return (
    <form action={action} className="relative">
      <Honeypot />
      <div className={cn("flex gap-2", compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row max-w-md")}>
        <label className="sr-only" htmlFor="nl-email">Email address</label>
        <input id="nl-email" name="email" type="email" required placeholder="you@example.com" className="field flex-1" />
        <button disabled={pending} className="btn btn-primary justify-center disabled:opacity-60">
          {pending ? "Subscribing…" : buttonLabel}
        </button>
      </div>
      <Status state={state} />
    </form>
  );
}

export function CommentForm({ postId }: { postId: number }) {
  const [state, action, pending] = useActionState(submitComment, null);
  if (state?.ok) return <div className="card p-5"><Status state={state} /></div>;
  return (
    <form action={action} className="card p-5 sm:p-6 relative space-y-4">
      <Honeypot />
      <input type="hidden" name="postId" value={postId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Name *</span>
          <input name="name" required maxLength={80} className="field mt-1" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Email</span> <span className="text-muted">(optional, never shown)</span>
          <input name="email" type="email" className="field mt-1" />
        </label>
      </div>
      <label className="block text-sm">
        <span className="font-medium">Comment *</span>
        <textarea name="content" required rows={4} maxLength={3000} className="field mt-1" />
      </label>
      <button disabled={pending} className="btn btn-primary disabled:opacity-60">
        {pending ? "Posting…" : "Post comment"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, null);
  if (state?.ok) return <div className="card p-6"><Status state={state} /></div>;
  return (
    <form action={action} className="card p-6 sm:p-8 relative space-y-4">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Name *</span>
          <input name="name" required className="field mt-1" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Email *</span>
          <input name="email" type="email" required className="field mt-1" />
        </label>
      </div>
      <label className="block text-sm">
        <span className="font-medium">Subject</span>
        <input name="subject" className="field mt-1" />
      </label>
      <label className="block text-sm">
        <span className="font-medium">Message *</span>
        <textarea name="message" required rows={6} className="field mt-1" />
      </label>
      <button disabled={pending} className="btn btn-primary disabled:opacity-60">
        <Send className="h-4 w-4" /> {pending ? "Sending…" : "Send message"}
      </button>
      <Status state={state} />
    </form>
  );
}
