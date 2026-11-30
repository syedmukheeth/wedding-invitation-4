/**
 * Theme contract. Every site's src/theme must export these names.
 *
 * Design 4, Kalyanam (Telugu): paper, kumkum brick as the ONE accent, mango-leaf olive for ornament only.
 * Type: Ramaraja (Telugu and Latin display), Anek Telugu (text). No gradient text, no italics.
 * Shapes: imagery uses the mandapam arch; buttons and chips are pills; containers and inputs are 16px.
 * Imagery: real red silk (the thera), real Pochampally ikat with pearls. No couple photos.
 */
import type { ThemeOverrides } from "@/engine/components/overrides";
import { Hero } from "./Hero";

export { Intro } from "./Intro";
export { SignatureScene } from "./SignatureScene";
export { ArchFrame, Divider, EventIcon, InfoIcon, Mandala } from "./ornaments";

export const overrides: ThemeOverrides = { Hero };

export const theme = {
  name: "Kalyanam",
  /** Talambralu: turmeric rice and pearls; also jasmine when the thera drops. */
  petalColors: ["#E8B634", "#F2C94C", "#D9A21B", "#FFFDF5", "#F7F1DE"],
} as const;
