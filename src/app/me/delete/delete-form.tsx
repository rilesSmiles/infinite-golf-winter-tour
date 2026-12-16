"use client";

import { useActionState } from "react";
import { deleteAccount } from "@/app/actions/account";
import type { ActionResult } from "@/app/actions/auth";
import { PillButton } from "@/components/app";
import { FormError, TourField } from "@/components/tour";

export function DeleteForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(deleteAccount, null);
  return (
    <form action={action} className="flex flex-col gap-[14px]">
      <TourField tone="light" label="Type DELETE to confirm" name="confirm" autoCapitalize="characters" autoComplete="off" />
      {state && !state.ok && <FormError>{state.error}</FormError>}
      <PillButton variant="maroon" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account"}
      </PillButton>
    </form>
  );
}
