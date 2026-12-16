"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { resendConfirmation, signUp } from "@/app/actions/auth";
import type { BackdropName } from "@/components/backdrop";
import {
  Checkbox,
  FormError,
  GlassButton,
  HeadingGap,
  OptionCard,
  TextButton,
  TourField,
  TourLead,
  TourScreen,
  TourTitle,
  Toggle,
} from "@/components/tour";

type Style = "name" | "instagram";
type Step = "name" | "display" | "handle" | "login" | "options";

/** Each step's backdrop, from the matching NEW DESIGN frame. */
const BACKDROP: Record<Step, BackdropName> = {
  name: "name",
  display: "display",
  handle: "display",
  login: "login",
  options: "options",
};

export function JoinForm() {
  const [step, setStep] = useState<Step>("name");
  const [history, setHistory] = useState<Step[]>([]);
  const [style, setStyle] = useState<Style>("name");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [member, setMember] = useState(false);
  const [showOnBoards, setShowOnBoards] = useState(true);
  const [adult, setAdult] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [checkEmail, setCheckEmail] = useState(false);
  const router = useRouter();

  const cleanHandle = handle.trim().replace(/^@/, "");

  function go(to: Step) {
    setHistory((h) => [...h, step]);
    setStep(to);
    window.scrollTo(0, 0);
  }

  function back() {
    setError("");
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) setStep(prev);
      return h.slice(0, -1);
    });
  }

  function next(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === "name") {
      if (!first.trim()) return setError("Add your first name.");
      if (!last.trim()) return setError("Add your last name. Only the first letter shows on the boards.");
      return go("display");
    }
    if (step === "display") return go(style === "instagram" ? "handle" : "login");
    if (step === "handle") {
      if (!/^[A-Za-z0-9._]{1,30}$/.test(cleanHandle)) return setError("Check your Instagram handle.");
      return go("login");
    }
    if (step === "login") {
      if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Check your email address.");
      if (password.length < 8) return setError("Use at least 8 characters for your password.");
      if (password !== confirm) return setError("Those passwords don't match.");
      return go("options");
    }
    submit();
  }

  function submit() {
    if (!showOnBoards) return setError("Tick the first box. The tour is a public leaderboard, so your name and scores need to show.");
    if (!adult) return setError("Confirm you're 18 or older, or that a parent or guardian said yes.");
    startTransition(async () => {
      const res = await signUp({
        style, firstName: first, lastName: last, handle, email, password,
        member, showOnBoards, ageConfirmed: adult, newsletter,
      });
      if (!res.ok) return setError(res.error);
      if (res.checkEmail) return setCheckEmail(true);
      router.push("/welcome/new");
    });
  }

  if (checkEmail) return <ConfirmEmail email={email} />;

  const button =
    step === "options" ? (pending ? "Creating your profile…" : "Complete & post your round!") : "Continue";

  return (
    <TourScreen backdrop={BACKDROP[step]} headerColor={step === "options" ? "green" : "orange"} progress={step}>
      <form onSubmit={next} className="flex flex-1 flex-col" noValidate>
        <HeadingGap />

        {step === "name" && (
          <div className="flex flex-col">
            <TourTitle>Tell us a bit about yourself</TourTitle>
            <div className="mt-9 flex flex-col gap-[14px]">
              <TourField label="First name" value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" placeholder="Jordan" />
              <TourField label="Last name" value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" placeholder="Kowalski" />
            </div>
            <div className="mt-6">
              <Toggle checked={member} onChange={setMember}>
                I&apos;m an Infinite Golf member
              </Toggle>
            </div>
          </div>
        )}

        {step === "display" && (
          <div className="flex flex-col gap-[23px]">
            <div className="flex flex-col gap-[10px]">
              <TourTitle>How should your name show on the boards?</TourTitle>
              <TourLead className="max-w-[278px]">This is how you appear on every board and on the lounge TV.</TourLead>
            </div>
            <fieldset className="flex flex-col gap-[9px]">
              <legend className="sr-only">Name style</legend>
              <OptionCard name="style" value="name" selected={style === "name"} onChange={() => setStyle("name")}>
                First name and last initial
              </OptionCard>
              <OptionCard name="style" value="instagram" selected={style === "instagram"} onChange={() => setStyle("instagram")}>
                Instagram handle
              </OptionCard>
            </fieldset>
          </div>
        )}

        {step === "handle" && (
          <div className="flex flex-col gap-[23px]">
            <TourTitle>Ok! What&apos;s your handle?</TourTitle>
            <TourField
              label="Instagram handle"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@birdie.szn"
              autoCapitalize="none"
              autoCorrect="off"
            />
          </div>
        )}

        {step === "login" && (
          <div className="flex flex-col gap-[25px]">
            <div className="flex flex-col gap-[5px]">
              <TourTitle className="leading-[1.15]">Create your login</TourTitle>
              <TourLead>Log in next time to add rounds.</TourLead>
            </div>
            <div className="flex flex-col gap-[14px]">
              <TourField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="jordan@email.com" />
              <TourField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
              <TourField label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </div>
          </div>
        )}

        {step === "options" && (
          <div className="flex flex-col gap-[25px]">
            <TourTitle>A few quick choices</TourTitle>
            <Checkbox checked={showOnBoards} onChange={setShowOnBoards}>
              Show my name and scores on the Winter Tour leaderboards and the lounge TV. (Required)
            </Checkbox>
            <Checkbox checked={adult} onChange={setAdult}>
              I&apos;m 18 or older, or a parent or guardian has said yes. (Required)
            </Checkbox>
            <Checkbox checked={newsletter} onChange={setNewsletter}>
              Send me Infinite Golf news and offers by email. (Optional)
            </Checkbox>
          </div>
        )}

        {error && <div className="mt-5"><FormError>{error}</FormError></div>}

        <div className="min-h-10 flex-1" />
        <GlassButton type="submit" disabled={pending}>
          {button}
        </GlassButton>
        <div className="flex h-[32px] items-center justify-center">
          {history.length > 0 && (
            <TextButton type="button" onClick={back} className="text-[14px]">
              Back
            </TextButton>
          )}
        </div>
      </form>
    </TourScreen>
  );
}

/** "Confirm your email address" (Figma 16:755). */
function ConfirmEmail({ email }: { email: string }) {
  const [sent, setSent] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const router = useRouter();
  async function resend() {
    setSent("sending");
    const res = await resendConfirmation(email);
    setSent(res.ok ? "sent" : "error");
  }
  return (
    <TourScreen backdrop="confirm" headerColor="green" progress="confirm">
      <HeadingGap />
      <div className="flex flex-col gap-[25px]">
        <TourTitle>Confirm your email address</TourTitle>
        <TourLead className="text-[14px] leading-[1.4]">
          Check your inbox and click the link to confirm your email address and finish setting up your account.
          <br />
          <br />
          It may take a couple minutes, and remember to check your spam folder just in case!
        </TourLead>
        <p className="py-[6px] text-[15px] font-medium text-cream" role="status">
          {sent === "sent" ? (
            <>New link sent to {email}.</>
          ) : sent === "error" ? (
            <>That didn&apos;t send. Wait a minute, then try again.</>
          ) : (
            <>
              Don&apos;t see anything?{" "}
              <button type="button" onClick={resend} disabled={sent === "sending"} className="underline underline-offset-2">
                {sent === "sending" ? "Sending…" : "Send another link."}
              </button>
            </>
          )}
        </p>
      </div>
      <div className="min-h-10 flex-1" />
      <GlassButton type="button" onClick={() => router.push("/post")}>
        Complete &amp; post your round!
      </GlassButton>
      <div className="h-[32px]" />
    </TourScreen>
  );
}
