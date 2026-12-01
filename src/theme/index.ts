/**
 * Theme contract. Every site's src/theme must export these names.
 *
 * Design 4, Kalyanam (Telugu): a printed subhalekha. Jasmine white paper, maroon ink, kumkum red as the ONE accent.
 * Type: Gloock (Latin display), Tenali Ramakrishna (Telugu display), Anek Telugu (text). No gradient text, no italics.
 * Shapes: imagery uses the gopuram silhouette; buttons and chips are pills; containers and inputs are 16px.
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
  /** Talambralu: turmeric rice, pearls and a pinch of kumkum; also jasmine when the thera drops. */
  petalColors: ["#E2A72E", "#EBBF52", "#FFFFFF", "#F2F1EC", "#C3261C"],
} as const;
