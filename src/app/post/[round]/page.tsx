import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink, Lead, Note, Screen, ScreenHeader, Title } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

async function Status({ params }: { params: Promise<{ round: string }> }) {
  await connection();
  const { round } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("rounds").select("id, score, status, flag_reasons, staff_note").eq("id", round).maybeSingle();
  if (!data) notFound();
  if (data.status === "posted") {
    return (
      <>
        <Title>You&apos;re on the board</Title>
        <p className="rounded-[16px] bg-fairway p-4 font-heading text-[40px] text-paper">{data.score}</p>
        <div className="flex-1" />
        <ButtonLink href="/boards/tour">See the leaderboards</ButtonLink>
        <ButtonLink href="/me" variant="secondary">Go to my profile</ButtonLink>
      </>
    );
  }
  if (data.status === "rejected") {
    return (
      <>
        <Title>We couldn&apos;t post this one</Title>
        {data.staff_note && <Note>{data.staff_note}</Note>}
        <div className="flex-1" />
        <ButtonLink href="/post">Post a round</ButtonLink>
      </>
    );
  }
  return (
    <>
      <Title>We&apos;re double-checking this one</Title>
      <Lead small>Someone from Infinite Golf will look at your photo. Your round goes up as soon as they confirm it.</Lead>
      {data.flag_reasons?.length > 0 && (
        <Note>
          <span className="block text-[11px] tracking-[0.88px] text-rust uppercase">What we spotted</span>
          {data.flag_reasons.join(" ")}
        </Note>
      )}
      <div className="flex-1" />
      <ButtonLink href="/post" variant="secondary">Upload a clearer photo</ButtonLink>
      <ButtonLink href="/me">Go to my profile</ButtonLink>
    </>
  );
}

export default function RoundStatus({ params }: PageProps<"/post/[round]">) {
  return (
    <Screen>
      <ScreenHeader />
      <Suspense fallback={<div className="flex-1" />}>
        <Status params={params} />
      </Suspense>
    </Screen>
  );
}
