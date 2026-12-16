"use client";

import { useState, useTransition } from "react";
import { submitRound } from "@/app/actions/rounds";
import { FormError, HeadingGap, TextButton, TourLead, TourScreen, TourSelect, TourTitle } from "@/components/tour";
import { PillButton } from "@/components/app";
import { NavBar } from "@/components/nav-bar";
import { ProcessingView } from "./processing-view";

const hourLabel = (h: number) => {
  const suffix = h < 12 ? "AM" : "PM";
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}:00 ${suffix}`;
};

/** "2027-01-23" to "Sat, Jan 23, 2027". */
const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Shrinks a phone photo to at most 1600 px so it uploads quickly on bay Wi-Fi. */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "scorecard.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function RoundForm({ courses, today, yesterday }: { courses: { id: number; name: string }[]; today: string; yesterday: string }) {
  const [pending, startTransition] = useTransition();
  const [step, setStep] = useState<"photo" | "details">("photo");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [course, setCourse] = useState(String(courses[0]?.id ?? ""));
  const [score, setScore] = useState("");
  const [holes, setHoles] = useState<9 | 18>(18);
  const [day, setDay] = useState(today);
  const [hour, setHour] = useState<string>("");
  const [error, setError] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    if (!original) return;
    setError("");
    const file = await shrink(original);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setStep("details");
    window.scrollTo(0, 0);
  }

  function toDetails() {
    if (!photo) return setError("Add a photo of your scorecard first.");
    setError("");
    setStep("details");
    window.scrollTo(0, 0);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = Number(score);
    const [lo, hi] = holes === 18 ? [50, 150] : [25, 75];
    if (!Number.isInteger(n) || n < lo || n > hi) return setError(`Enter your total score for ${holes} holes.`);
    if (hour === "") return setError("Pick the time you started.");
    if (!photo) return setError("Add a photo of your scorecard.");
    const fd = new FormData();
    fd.set("photo", photo);
    fd.set("courseId", course);
    fd.set("score", String(n));
    fd.set("holes", String(holes));
    fd.set("playedOn", day);
    fd.set("startHour", hour);
    startTransition(async () => {
      const res = await submitRound(fd);
      if (res && !res.ok) setError(res.error);
    });
  }

  // Shown while the round uploads; the server then sends the player to the round's status page.
  if (pending) return <ProcessingView photoUrl={preview} />;

  if (step === "photo") {
    return (
      <TourScreen backdrop="cream">
        <HeadingGap size="md" />
        <TourTitle tone="light">Let&rsquo;s get your round on the leaderboard</TourTitle>
        <TourLead tone="light" className="mt-[38px]">Upload a photo of your scorecard</TourLead>
        <label className="relative mt-[6px] flex h-[250px] cursor-pointer flex-col items-center justify-center gap-[10px] overflow-clip rounded-[16px] border-[1.5px] border-dashed border-rust bg-cream text-center">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your scorecard photo" className="absolute inset-0 size-full object-cover" />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/icon-camera.svg" alt="" width={32} height={32} />
              <span className="text-[13px] text-muted">
                Tap to take a photo
                <br />
                or choose one from your phone
              </span>
            </>
          )}
          <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
        </label>
        <div className="mt-[38px] flex flex-col gap-3">
          <label className="flex w-full cursor-pointer items-center justify-center rounded-full bg-fairway px-5 py-[10px] font-heading text-[20px] text-paper">
            {photo ? "Retake photo" : "Take a photo"}
            <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
          </label>
          <label className="flex w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-fairway px-5 py-[10px] font-heading text-[20px] text-fairway">
            Choose from my photos
            <input type="file" accept="image/*" onChange={pick} className="sr-only" />
          </label>
        </div>
        {error && <div className="mt-4"><FormError>{error}</FormError></div>}
        {photo && (
          <TextButton tone="light" type="button" onClick={toDetails} className="mt-3 self-end">
            Next &rarr;
          </TextButton>
        )}
        <div aria-hidden className="h-[110px] shrink-0" />
        <NavBar active="post" />
      </TourScreen>
    );
  }

  return (
    <TourScreen backdrop="cream">
      <form onSubmit={submit} className="flex flex-1 flex-col" noValidate>
        <button type="button" onClick={() => setStep("photo")} className="mt-[21px] self-start py-[6px] text-[14px] font-medium text-orange">
          &larr; Back
        </button>
        <div aria-hidden className="h-[clamp(12px,2.5svh,20px)] shrink-0" />
        <TourTitle tone="light">
          Tell us alllll
          <br />
          about it
        </TourTitle>
        <div className="mt-[38px] flex flex-col gap-4">
          <TourSelect label="Course" value={course} onChange={(e) => setCourse(e.target.value)}>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </TourSelect>
          <TourSelect label="Holes played" value={holes} onChange={(e) => setHoles(Number(e.target.value) === 9 ? 9 : 18)}>
            <option value={18}>18 holes</option>
            <option value={9}>9 holes</option>
          </TourSelect>
          <label className="flex w-full flex-col gap-[6px]">
            <span className="text-[13px] font-medium text-forest uppercase">Total score</span>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder={holes === 18 ? "71" : "36"}
              className="w-full rounded-[12px] border border-fairway/45 bg-paper/60 px-[14px] py-[12px] text-[16px] text-forest outline-none placeholder:text-forest/40 focus:border-[#ff7900]"
            />
          </label>
          <TourSelect label="Date played" value={day} onChange={(e) => setDay(e.target.value)}>
            <option value={today}>{dayLabel(today)} (today)</option>
            <option value={yesterday}>{dayLabel(yesterday)} (yesterday)</option>
          </TourSelect>
          <TourSelect label="Time you started" value={hour} onChange={(e) => setHour(e.target.value)}>
            <option value="">Pick a time</option>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {hourLabel(h)}
              </option>
            ))}
          </TourSelect>
        </div>
        {holes === 9 && (
          <TourLead tone="light" className="mt-3 text-[13px]">9-hole rounds count on The Iron Man. The other boards rank 18-hole rounds.</TourLead>
        )}
        {error && <div className="mt-4"><FormError>{error}</FormError></div>}
        <div className="min-h-[38px] flex-1" />
        <PillButton variant="green" type="submit">
          Done
        </PillButton>
      </form>
    </TourScreen>
  );
}
