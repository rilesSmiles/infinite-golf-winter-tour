"use client";

import { useActionState, useState } from "react";
import { changeEmail, changePassword, updateBoardName } from "@/app/actions/account";
import type { ActionResult } from "@/app/actions/auth";
import { PillButton, SectionLabel } from "@/components/app";
import { FormError, OptionCard, TourField } from "@/components/tour";
import type { Me } from "@/lib/session";

function Saved({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="rounded-[12px] border border-teal bg-teal/30 px-3 py-2 text-[14px] leading-[1.4] text-forest">
      {children}
    </p>
  );
}

function Result({ state, ok }: { state: ActionResult | null; ok: React.ReactNode }) {
  if (!state) return null;
  return state.ok ? <Saved>{ok}</Saved> : <FormError>{state.error}</FormError>;
}

/** How your name shows on the boards. */
export function NameForm({ me }: { me: Me }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(updateBoardName, null);
  const [style, setStyle] = useState(me.displayStyle);
  return (
    <form action={action} className="flex flex-col gap-[14px]">
      <SectionLabel>On the boards</SectionLabel>
      {/* The choice travels in a hidden field: React resets the form after saving, which can unset the radios. */}
      <input type="hidden" name="style" value={style} />
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="How your name shows">
        <OptionCard name="styleChoice" value="name" selected={style === "name"} onChange={() => setStyle("name")}>
          First name and last initial
        </OptionCard>
        <OptionCard name="styleChoice" value="instagram" selected={style === "instagram"} onChange={() => setStyle("instagram")}>
          Instagram handle
        </OptionCard>
      </div>
      <TourField tone="light" label="First name" name="firstName" defaultValue={me.firstName} autoComplete="given-name" />
      <TourField
        tone="light"
        label={style === "name" ? "Last name (only the first letter shows)" : "Last name (staff only, not on the boards)"}
        name="lastName"
        defaultValue={me.lastInitial}
        autoComplete="family-name"
      />
      {style === "instagram" && (
        <TourField tone="light" label="Instagram handle" name="handle" defaultValue={me.instagramHandle ? `@${me.instagramHandle}` : ""} placeholder="@yourhandle" autoCapitalize="none" />
      )}
      <Result state={state} ok="Saved. The boards show your new name now." />
      <PillButton variant="orange" disabled={pending}>
        {pending ? "Saving…" : "Save name"}
      </PillButton>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(changeEmail, null);
  return (
    <form action={action} className="flex flex-col gap-[14px]">
      <SectionLabel>Email</SectionLabel>
      <TourField tone="light" label="Email" type="email" name="email" defaultValue={email} autoComplete="email" />
      <Result state={state} ok="Check your new inbox and click the link to confirm the change. Your old email works until then." />
      <PillButton variant="teal" disabled={pending}>
        {pending ? "Sending…" : "Change email"}
      </PillButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(changePassword, null);
  return (
    <form action={action} className="flex flex-col gap-[14px]">
      <SectionLabel>Password</SectionLabel>
      <TourField tone="light" label="New password" type="password" name="password" autoComplete="new-password" minLength={8} />
      <TourField tone="light" label="Confirm new password" type="password" name="confirm" autoComplete="new-password" minLength={8} />
      <Result state={state} ok="Password changed." />
      <PillButton variant="teal" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </PillButton>
    </form>
  );
}
