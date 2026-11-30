import type { ComponentType, ReactNode } from "react";
import type { ResolvedWedding } from "../types";

export interface SectionProps {
  wedding: ResolvedWedding;
}

export interface HeroProps {
  wedding: ResolvedWedding;
  guestLine: ReactNode;
  revealed: boolean;
}

/**
 * A theme can replace any engine section with its own layout, so every design
 * feels like its own world while dates, language, RSVP and calendar logic stay shared.
 */
export interface ThemeOverrides {
  Hero?: ComponentType<HeroProps>;
  Families?: ComponentType<SectionProps>;
  Couple?: ComponentType<SectionProps>;
  Events?: ComponentType<SectionProps>;
  Gallery?: ComponentType<SectionProps>;
  Info?: ComponentType<SectionProps>;
  Rsvp?: ComponentType<SectionProps>;
  Footer?: ComponentType<SectionProps>;
  /** Place the signature scene straight after the hero. */
  signatureFirst?: boolean;
}
