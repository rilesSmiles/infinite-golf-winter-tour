"use client";

import { useActionState } from "react";
import { requestReset, type ActionResult } from "@/app/actions/auth";
import { FormError, GlassButton, HeadingGap, TextLink, TourField, TourLead, TourScreen, TourTitle } from "@/components/tour";

export default function Reset() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(requestReset, null);
  return (
    <TourScreen backdrop="login">
      <HeadingGap />
      {state?.ok ? (
        <>
          <TourTitle className="leading-[1.15]">Check your email</TourTitle>
          <TourLead className="mt-[10px]">
            If there&apos;s a profile with that email, we sent a reset link. Open it on this phone to choose a new password.
          </TourLead>
        </>
      ) : (
        <form action={action} className="flex flex-1 flex-col">
          <TourTitle className="leading-[1.15]">Forgot your password?</TourTitle>
          <TourLead className="mt-[5px]">Enter the email on your profile and we&apos;ll send you a reset link.</TourLead>
          <div className="mt-[25px]">
            <TourField label="Email" type="email" name="email" autoComplete="email" placeholder="jordan@email.com" required />
          </div>
          {state && !state.ok && (
            <div className="mt-4">
              <FormError>{state.error}</FormError>
            </div>
          )}
          <div className="min-h-10 flex-1" />
          <GlassButton type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send reset link"}
          </GlassButton>
          <TextLink href="/login" className="self-center">
            Back to log in
          </TextLink>
        </form>
      )}
    </TourScreen>
  );
}
