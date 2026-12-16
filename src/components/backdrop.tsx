"use client";

import { ShaderEffect } from "@figma/expressive-components";
import { useEffect, useState } from "react";
import { manifest, render, setup } from "@/lib/custom-effects/pattern-refraction";

/** Background gradients and shader settings for each screen in the NEW DESIGN frame. */
export const BACKDROPS = {
  // Opening Screen (9:1070)
  opening: {
    gradient: "linear-gradient(180deg, #10210b 0%, #234710 67.788%, #986232 100%)",
    base: "linear-gradient(180deg, #16300f 0%, #234710 100%)",
    params: { iorDispersion: 57, frost: 25, amount: 100, seamlessness: 42 },
  },
  // Sign Up flow | name (10:1198)
  name: {
    gradient: "linear-gradient(180deg, #10210b 0%, #234710 46.635%, #a56328 80.769%, #a56328 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 23, seamlessness: 47 },
  },
  // Sign up flow | display (10:1304), also used for | handle (10:1351)
  display: {
    gradient: "linear-gradient(180deg, #132e0c 0%, #234710 19.231%, #9f5818 79.808%, #9f5818 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 23, seamlessness: 47 },
  },
  // Sign up flow | login (10:1373) and Login Page (10:1468)
  login: {
    gradient: "linear-gradient(180deg, #234710 0%, #9c581a 55.288%, #ff7900 95.673%, #ff7900 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
  // Sign up flow | options (10:1430)
  options: {
    gradient:
      "linear-gradient(180deg, rgb(255, 121, 0) 0%, rgb(167, 88, 16) 25%, rgb(144, 75, 13) 50%, rgb(167, 88, 16) 75%, rgb(255, 121, 0) 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
  // Post a round screens (10:1501, 10:1543, 10:1583)
  cream: {
    gradient:
      "linear-gradient(180deg, rgb(252, 245, 230) 0%, rgb(250, 242, 213) 50.481%, rgb(255, 211, 150) 77.404%, rgb(255, 121, 0) 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
  // Confirm your email (16:755)
  confirm: {
    gradient:
      "linear-gradient(180deg, rgb(255, 121, 0) 0%, rgb(219, 115, 21) 25%, rgb(198, 106, 22) 50%, rgb(219, 115, 21) 75%, rgb(255, 121, 0) 100%)",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
  // You're in! (16:795) and Have a good round (17:893)
  teal: {
    gradient: "#67bd9f",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
  // Home page (17:1020), account page (17:1056), leaderboards and settings
  home: {
    gradient: "#faf2d5",
    params: { iorDispersion: 0, frost: 0, amount: 48, seamlessness: 47 },
  },
} as const;

export type BackdropName = keyof typeof BACKDROPS;

/** Backdrops that have a baked texture image (rendered from the Figma frames) for phones. Flat colours don't need one. */
const TEXTURE: Partial<Record<BackdropName, string>> = {
  opening: "/brand/bg/opening.jpg",
  name: "/brand/bg/name.jpg",
  display: "/brand/bg/display.jpg",
  login: "/brand/bg/login.jpg",
  options: "/brand/bg/options.jpg",
  cream: "/brand/bg/cream.jpg",
  confirm: "/brand/bg/confirm.jpg",
};

/** Live shader needs WebGPU plus Chrome's HTML-in-Canvas. Phones (Safari, most Android) don't have it yet. */
function useLiveShader() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const gpu = (navigator as Navigator & { gpu?: unknown }).gpu;
    const Queue = (globalThis as { GPUQueue?: { prototype: object } }).GPUQueue;
    setLive(Boolean(gpu && Queue && "copyElementImageToTexture" in Queue.prototype));
  }, []);
  return live;
}

/**
 * Full-screen gradient with the Figma "Pattern refraction" shader on top.
 * Where the live shader can't run, a texture image exported from the same Figma frame shows instead.
 */
export function Backdrop({ name }: { name: BackdropName }) {
  const b = BACKDROPS[name];
  const live = useLiveShader();
  const texture = TEXTURE[name];
  const shaders = [
    {
      setup,
      render,
      manifest,
      params: {
        ...b.params,
        centerHandle: { x: 50, y: 50, radius: 8.15999984741211, angle: 45 },
        patternType: 3,
        pixelWrapMode: 1,
      },
    },
  ];
  const still = texture ? `url(${texture}) center / cover no-repeat, ${b.gradient}` : b.gradient;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: live && "base" in b ? b.base : still }}>
      {live ? (
        <ShaderEffect className="h-full w-full" shaders={shaders}>
          <div className="h-lvh w-full" style={{ background: b.gradient }} />
        </ShaderEffect>
      ) : (
        <div className="h-lvh w-full" style={{ background: still }} />
      )}
    </div>
  );
}
