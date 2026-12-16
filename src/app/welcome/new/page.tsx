import { redirect } from "next/navigation";

/** "You're in!" was retired (Riles, Dec 16). The confirm-email link still points here, so send people home. */
export default function WelcomeNew() {
  redirect("/home");
}
