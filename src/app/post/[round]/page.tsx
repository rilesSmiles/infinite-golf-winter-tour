import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TextLink } from "@/components/tour";
import { createClient } from "@/lib/supabase/server";
import { ProcessingView } from "../processing-view";

async function Status({ params }: { params: Promise<{ round: string }> }) {
  await connection();
  const { round } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("rounds")
    .select("id, score, status, flag_reasons, staff_note, photo_path")
    .eq("id", round)
    .maybeSingle();
  if (!data) notFound();

  // The scorecard bucket is private; a short-lived link lets the player see their own photo.
  let photoUrl: string | undefined;
  if (data.photo_path) {
    const { data: signed } = await supabase.storage.from("scorecards").createSignedUrl(data.photo_path, 600);
    photoUrl = signed?.signedUrl;
  }

  if (data.status === "posted") {
    return (
      <ProcessingView
        photoUrl={photoUrl}
        title={<>You&rsquo;re on the board!</>}
        lead={`Your ${data.score} is posted. Nice round.`}
        checks="done"
        footer={<TextLink tone="light" href="/boards/tour">See the leaderboards &rarr;</TextLink>}
      />
    );
  }
  if (data.status === "rejected") {
    return (
      <ProcessingView
        photoUrl={photoUrl}
        title={<>We couldn&rsquo;t post this one</>}
        lead={data.staff_note || "Something on the scorecard didn't match. Try posting it again with a clearer photo."}
        checks={null}
        footer={<TextLink tone="light" href="/post">Post a round &rarr;</TextLink>}
      />
    );
  }
  return (
    <ProcessingView
      photoUrl={photoUrl}
      lead="Someone from Infinite Golf is giving your scorecard a quick check. Your round goes up as soon as it's confirmed."
      checks="waiting"
      footer={<TextLink tone="light" href="/home">Next &rarr;</TextLink>}
    >
      {data.flag_reasons?.length > 0 && (
        <p className="mt-5 rounded-[12px] bg-cream px-3 py-2 text-[14px] leading-[1.4] text-forest">{data.flag_reasons.join(" ")}</p>
      )}
    </ProcessingView>
  );
}

export default function RoundStatus({ params }: PageProps<"/post/[round]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <Status params={params} />
    </Suspense>
  );
}
