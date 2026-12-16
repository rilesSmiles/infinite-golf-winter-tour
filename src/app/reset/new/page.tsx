"use client";

import { useActionState } from "react";
import { setNewPassword, type ActionResult } from "@/app/actions/auth";
import { FormError, GlassButton, HeadingGap, TextLink, TourField, TourLead, TourScreen, TourTitle } from "@/components/tour";

/** Where the reset-password email lands (via /auth/confirm, which signs the player in first). */
export default function NewPassword() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(setNewPassword, null);
  return (
    <TourScreen backdrop="login">
      <HeadingGap />
      <form action={action} className="flex flex-1 flex-col">
        <TourTitle className="leading-[1.15]">Pick a new password</TourTitle>
        <TourLead className="mt-[5px]">Then you&apos;re straight back to posting rounds.</TourLead>
        <div className="mt-[25px] flex flex-col gap-[14px]">
          <TourField label="New password" type="password" name="password" autoComplete="new-password" required minLength={8} />
          <TourField label="Confirm password" type="password" name="confirm" autoComplete="new-password" required minLength={8} />
        </div>
        {state && !state.ok && (
          <div className="mt-4">
            <FormError>{state.error}</FormError>
          </div>
        )}
        <div className="min-h-10 flex-1" />
        <GlassButton type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save and post a round"}
        </GlassButton>
        <TextLink href="/reset" className="self-center">
          Need a new link?
        </TextLink>
      </form>
    </TourScreen>
  );
}
