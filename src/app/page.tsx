import Image from "next/image";
import { SolidButtonLink, TourScreen } from "@/components/tour";

/** Opening Screen (Figma 9:1070). */
export default function Home() {
  return (
    <TourScreen backdrop="opening" showHeader={false}>
      <div className="flex flex-1 flex-col items-center justify-between gap-[clamp(40px,10svh,144px)] pt-[34px]">
        <div className="flex flex-col items-center">
          <Image src="/brand/logo-mark.svg" alt="" width={62} height={67} priority unoptimized />
          <h1 className="mt-2 text-center whitespace-nowrap">
            <span className="block font-script text-[76px] leading-[1.15] text-[#ff7900]">Winter Tour</span>
            <span className="-mt-1 block font-heading text-[94px] leading-[0.62] tracking-[0.94px] text-[#ff7900]/57">2027</span>
          </h1>
        </div>

        <div className="flex w-full flex-col items-center gap-6">
          <SolidButtonLink href="/join" className="bg-[#ff7900] text-cream">
            Sign up for the Tour
          </SolidButtonLink>
          <div className="flex w-full flex-col items-center gap-[5px]">
            <p className="text-[14px] font-medium tracking-[0.84px] text-cream uppercase">Already have an account?</p>
            <SolidButtonLink href="/login" className="border border-cream/30 bg-cream/20 text-cream">
              Log in
            </SolidButtonLink>
          </div>
        </div>

        <Image src="/brand/infinite-golf-wordmark.svg" alt="Infinite Golf" width={213} height={89} unoptimized />
      </div>
    </TourScreen>
  );
}
