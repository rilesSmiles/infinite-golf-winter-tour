"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signUp } from "@/app/actions/auth";
import { Button, Field, Lead, Title } from "@/components/ui";

type Style = "name" | "instagram";

export function JoinForm() {
  const [step, setStep] = useState(1);
  const [style, setStyle] = useState<Style>("name");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [member, setMember] = useState(false);
  const [showOnBoards, setShowOnBoards] = useState(false);
  const [adult, setAdult] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [checkEmail, setCheckEmail] = useState(false);
  const router = useRouter();

  const cleanHandle = handle.trim().replace(/^@/, "");
  const preview =
    style === "name" ? `${first.trim() || "Jordan"} ${(last.trim()[0] || "K").toUpperCase()}.` : `@${cleanHandle || "birdie.szn"}`;

  function next() {
    setError("");
    if (step === 1) {
      if (!first.trim()) return setError("Add your first name.");
      if (style === "name" && !last.trim()) return setError("Add your last name. Only the first letter shows.");
      if (style === "instagram" && !cleanHandle) return setError("Add your Instagram handle.");
      return setStep(2);
    }
    if (step === 2) {
      if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Check your email address.");
      if (password.length < 8) return setError("Use at least 8 characters for your password.");
      if (password !== confirm) return setError("Those passwords don't match.");
      return setStep(3);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!showOnBoards) return setError("Tick the box to show your name and scores. The tour is a public leaderboard.");
    if (!adult) return setError("Confirm you're 18 or older, or that a parent or guardian said yes.");
    startTransition(async () => {
      const res = await signUp({
        style, firstName: first, lastName: last, handle, email, password,
        member, showOnBoards, ageConfirmed: adult, newsletter,
      });
      if (!res.ok) return setError(res.error);
      if (res.checkEmail) return setCheckEmail(true);
      router.push("/post");
    });
  }

  if (checkEmail) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <Title>Check your email</Title>
        <Lead small>We sent a link to {email}. Open it on this phone to finish setting up your profile, then post your round.</Lead>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <p className="text-[12px] text-muted">Step {step} of 3</p>

      {step === 1 && (
        <>
          <Title>How should your name show on the boards?</Title>
          <Lead small>This is how you appear on every board and on the lounge TV.</Lead>
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Name style</legend>
            {(
              [
                ["name", "First name and last initial", `Shows as ${style === "name" ? preview : "Jordan K."}`],
                ["instagram", "Instagram handle", `Shows as ${style === "instagram" ? preview : "@birdie.szn"}`],
              ] as const
            ).map(([value, label, sub]) => (
              <label
                key={value}
                className={`flex cursor-pointer flex-col gap-1 rounded-[14px] border p-3 ${style === value ? "border-fairway border-[1.5px] bg-white" : "border-line bg-paper"}`}
              >
                <input type="radio" name="style" value={value} checked={style === value} onChange={() => setStyle(value)} className="sr-only" />
                <span className="text-[14px] font-medium text-forest">{label}</span>
                <span className="text-[12px] text-muted">{sub}</span>
              </label>
            ))}
          </fieldset>
          <Field label="First name" value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" />
          {style === "name" ? (
            <Field label="Last name" hint="Only the first letter shows." value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" />
          ) : (
            <Field label="Instagram handle" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@" autoCapitalize="none" />
          )}
        </>
      )}

      {step === 2 && (
        <>
          <Title>Create your login</Title>
          <Lead small>Log in next time to add rounds or change a score.</Lead>
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <Field label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </>
      )}

      {step === 3 && (
        <>
          <Title>A few quick choices</Title>
          <label className="flex items-center justify-between gap-3 text-[14px] text-forest">
            I&apos;m an Infinite Golf member
            <input type="checkbox" role="switch" checked={member} onChange={(e) => setMember(e.target.checked)} className="h-6 w-11 accent-fairway" />
          </label>
          <p className="text-[12px] leading-[1.5] text-muted">
            Staff confirm memberships. Once confirmed, your rounds count on the Members&apos; Cup and a member badge shows next to your name.
          </p>
          <Check checked={showOnBoards} onChange={setShowOnBoards}>
            Show my name and scores on the Winter Tour leaderboards and the lounge TV. (Required)
          </Check>
          <Check checked={adult} onChange={setAdult}>
            I&apos;m 18 or older, or a parent or guardian has said yes. (Required)
          </Check>
          <Check checked={newsletter} onChange={setNewsletter}>
            Send me Infinite Golf news and offers by email. (Optional)
          </Check>
        </>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-rust">
          {error}
        </p>
      )}
      <div className="flex-1" />
      {step < 3 ? (
        <Button type="button" onClick={next}>
          Continue
        </Button>
      ) : (
        <Button type="submit" disabled={pending}>{pending ? "Creating your profile…" : "Create profile and post a round"}</Button>
      )}
      {step > 1 ? (
        <button type="button" onClick={() => setStep(step - 1)} className="py-1.5 text-[15px] font-medium text-rust underline">
          Back
        </button>
      ) : (
        <Link href="/login" className="py-1.5 text-center text-[15px] font-medium text-rust underline">
          Already have a profile? Log in
        </Link>
      )}
    </form>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-forest">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-fairway" />
      <span>{children}</span>
    </label>
  );
}
