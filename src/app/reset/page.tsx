"use client";

import { useActionState } from "react";
import { requestReset, type ActionResult } from "@/app/actions/auth";
import { Button, Field, Lead, Screen, ScreenHeader, Title } from "@/components/ui";

export default function Reset() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(requestReset, null);
  return (
    <Screen>
      <ScreenHeader />
      {state?.ok ? (
        <>
          <Title>Check your email</Title>
          <Lead small>If there&apos;s a profile with that email, we sent a reset link. Open it on this phone to choose a new password.</Lead>
        </>
      ) : (
        <form action={action} className="flex flex-1 flex-col gap-4">
          <Title>Reset your password</Title>
          <Lead small>Enter the email on your profile and we&apos;ll send you a reset link.</Lead>
          <Field label="Email" type="email" name="email" autoComplete="email" required />
          {state && !state.ok && <p className="text-[13px] text-rust">{state.error}</p>}
          <div className="flex-1" />
          <Button type="submit" disabled={pending}>Send reset link</Button>
        </form>
      )}
    </Screen>
  );
}
