import { WelcomeScreen } from "../welcome-screen";

export const metadata = { title: "You're in! | Winter Tour 2027" };

export default function YoureIn() {
  return <WelcomeScreen title={<>You&rsquo;re in!</>} lead="What will you get up to first?" done />;
}
