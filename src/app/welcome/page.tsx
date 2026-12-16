import { redirect } from "next/navigation";

/** The old "Have a good round?" stop after login is gone (Riles, Dec 16): logins go straight home. */
export default function Welcome() {
  redirect("/home");
}
