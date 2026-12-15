"use client";

import { useState, useTransition } from "react";
import { submitRound } from "@/app/actions/rounds";
import { Button, Lead, Note, Title } from "@/components/ui";

const hourLabel = (h: number) => {
  const suffix = h < 12 ? "AM" : "PM";
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}:00 ${suffix}`;
};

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
  const [step, setStep] = useState<1 | 2>(1);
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
    const file = await shrink(original);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setStep(2);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = Number(score);
    const [lo, hi] = holes === 18 ? [50, 150] : [25, 75];
    if (!Number.isInteger(n) || n < lo || n > hi) return setError(`Enter your total score for ${holes} holes.`);
    if (hour === "") return setError("Pick the time you booked.");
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

  if (step === 1) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <Title>Upload your scorecard</Title>
        <Lead small>Take a photo of the final scorecard screen in your bay before you leave.</Lead>
        <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-rust bg-cream text-center text-[12px] text-muted">
          <span aria-hidden className="text-[22px] text-rust">◉</span>
          Tap to take a photo
          <br />
          or choose one from your phone
          <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
        </label>
        <Note>
          <span className="block text-[11px] tracking-[0.88px] text-rust uppercase">For a quick check</span>
          Make sure the course name, total score and date are all in the photo.
        </Note>
        <div className="flex-1" />
        <label className="flex w-full cursor-pointer items-center justify-center rounded-full bg-fairway px-5 py-[15px] text-[15px] font-medium text-paper">
          Take a photo
          <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
        </label>
        <label className="flex w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-fairway px-5 py-[15px] text-[15px] font-medium text-fairway">
          Choose from my photos
          <input type="file" accept="image/*" onChange={pick} className="sr-only" />
        </label>
      </div>
    );
  }

  const select = "rounded-[12px] border border-line bg-white px-3 py-3 text-[15px] text-forest";
  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <Title>About this round</Title>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Your scorecard photo" className="max-h-40 w-full rounded-[12px] object-cover" />
      )}
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        Course
        <select value={course} onChange={(e) => setCourse(e.target.value)} className={select}>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="flex flex-col gap-1.5 text-[13px] text-muted">
        <legend className="mb-1.5">Holes played</legend>
        <div className="grid grid-cols-2 gap-2">
          {([18, 9] as const).map((h) => (
            <label
              key={h}
              className={`cursor-pointer rounded-full py-2.5 text-center text-[14px] font-medium ${holes === h ? "bg-forest text-paper" : "bg-cream text-forest"}`}
            >
              <input type="radio" name="holes" checked={holes === h} onChange={() => setHoles(h)} className="sr-only" />
              {h} holes
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        Total score
        <input inputMode="numeric" pattern="[0-9]*" value={score} onChange={(e) => setScore(e.target.value)} className={select} />
      </label>
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        Date played
        <select value={day} onChange={(e) => setDay(e.target.value)} className={select}>
          <option value={today}>Today</option>
          <option value={yesterday}>Yesterday</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        Time you booked
        <select value={hour} onChange={(e) => setHour(e.target.value)} className={select}>
          <option value="">Pick a time</option>
          {Array.from({ length: 24 }, (_, h) => (
            <option key={h} value={h}>
              {hourLabel(h)}
            </option>
          ))}
        </select>
        <span className="text-[12px]">Your start time decides whether the round counts on The Night Owl, for rounds started between midnight and 6 AM.</span>
      </label>
      {holes === 9 && <Note>9-hole rounds count on The Iron Man. The other boards rank 18-hole rounds.</Note>}
      {error && (
        <p role="alert" className="text-[13px] text-rust">
          {error}
        </p>
      )}
      <div className="flex-1" />
      <Button type="submit" disabled={pending}>{pending ? "Sending your round…" : "Submit round"}</Button>
      <button type="button" onClick={() => setStep(1)} className="py-1.5 text-[15px] font-medium text-rust underline">
        Use a different photo
      </button>
    </form>
  );
}
