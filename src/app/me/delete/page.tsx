import { AppScreen, PageTitle, PillLink } from "@/components/app";
import { DeleteForm } from "./delete-form";

export const metadata = { title: "Delete your account | Winter Tour 2027" };

export default function DeletePage() {
  return (
    <AppScreen active="me">
      <div className="mt-9 flex flex-col gap-6">
        <PageTitle>Delete your account?</PageTitle>
        <div className="flex flex-col gap-3 text-[16px] leading-[1.45] text-forest">
          <p>This removes your profile, every round you&apos;ve posted and your scorecard photos. You&apos;ll come off every leaderboard and the lounge TV.</p>
          <p className="font-medium">This can&apos;t be undone.</p>
        </div>
        <DeleteForm />
        <PillLink href="/me" variant="teal">
          Keep my account
        </PillLink>
      </div>
    </AppScreen>
  );
}
