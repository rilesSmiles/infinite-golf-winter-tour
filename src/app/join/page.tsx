import { Screen, ScreenHeader } from "@/components/ui";
import { JoinForm } from "./join-form";

export const metadata = { title: "Join the Winter Tour | Infinite Golf" };

export default function Join() {
  return (
    <Screen>
      <ScreenHeader />
      <JoinForm />
    </Screen>
  );
}
