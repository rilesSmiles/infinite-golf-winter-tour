"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, type ActionResult } from "@/app/actions/auth";
import { Button, Field } from "@/components/ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(logIn, null);
  return (
    <form action={action} className="flex flex-1 flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" type="email" name="email" autoComplete="email" required />
      <Field label="Password" type="password" name="password" autoComplete="current-password" required />
      <Link href="/reset" className="text-[13px] text-rust underline">
        Forgot your password?
      </Link>
      {state && !state.ok && (
        <p role="alert" className="text-[13px] text-rust">
          {state.error}
        </p>
      )}
      <div className="flex-1" />
      <Button type="submit" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
      <Link href="/join" className="py-1.5 text-center text-[15px] font-medium text-rust underline">
        New here? Create a profile
      </Link>
    </form>
  );
}
