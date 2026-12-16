"use client";

import { useActionState } from "react";
import { logIn, type ActionResult } from "@/app/actions/auth";
import { FormError, GlassButton, TextLink, TourField } from "@/components/tour";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(logIn, null);
  return (
    <form action={action} className="mt-[25px] flex flex-1 flex-col">
      <input type="hidden" name="next" value={next ?? ""} />
      {notice && (
        <div className="mb-4">
          <FormError>{notice}</FormError>
        </div>
      )}
      <div className="flex flex-col gap-[14px]">
        <TourField label="Email" type="email" name="email" autoComplete="email" placeholder="jordan@email.com" required />
        <TourField label="Password" type="password" name="password" autoComplete="current-password" required />
      </div>
      <TextLink href="/reset" className="mt-[25px] self-center">
        Forgot password?
      </TextLink>
      {state && !state.ok && (
        <div className="mt-4">
          <FormError>{state.error}</FormError>
        </div>
      )}
      <div className="min-h-10 flex-1" />
      <GlassButton type="submit" disabled={pending}>
        {pending ? "Logging in…" : "Post my round!"}
      </GlassButton>
      <TextLink href="/join" className="self-center">
        New here? Make a profile
      </TextLink>
    </form>
  );
}
