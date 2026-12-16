import { connection } from "next/server";
import { Suspense } from "react";
import { logOut } from "@/app/actions/auth";
import { AppScreen, PageTitle, PillButton, PillLink, SectionLabel } from "@/components/app";
import { TextLink } from "@/components/tour";
import { requirePlayer } from "@/lib/session";
import { EmailForm, NameForm, PasswordForm } from "./forms";

export const metadata = { title: "Account settings | Winter Tour 2027" };

async function Settings() {
  await connection();
  const me = await requirePlayer("/me/settings");
  return (
    <>
      {(me.memberStatus === "none" || me.memberStatus === "declined") && (
        <section className="flex flex-col gap-[14px]">
          <SectionLabel>Membership</SectionLabel>
          <p className="text-[15px] leading-[1.45] text-muted">Members play for the Members&apos; Cup, with its own prize.</p>
          <PillLink href="https://infinitegolf.ca/memberships-and-pricing#memberships" target="_blank" rel="noopener" variant="orange">
            Become a member
          </PillLink>
        </section>
      )}
      <NameForm me={me} />
      <EmailForm email={me.email} />
      <PasswordForm />
    </>
  );
}

/** Account settings, in the account page's style (17:1056). */
export default function SettingsPage() {
  return (
    <AppScreen active="me">
      <div className="mt-6 flex flex-col gap-[34px]">
        <div className="flex flex-col gap-3">
          <TextLink tone="light" href="/me" className="self-start py-0 text-[14px] text-orange no-underline">
            &larr; Back
          </TextLink>
          <PageTitle>Account settings</PageTitle>
        </div>
        <Suspense fallback={<div className="h-[400px] animate-pulse rounded-[15px] bg-line/40" />}>
          <Settings />
        </Suspense>
        <form action={logOut}>
          <PillButton variant="green">Log out</PillButton>
        </form>
      </div>
    </AppScreen>
  );
}
