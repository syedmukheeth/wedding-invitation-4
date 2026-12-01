import type { ComponentType, ReactNode } from "react";
import type { ResolvedWedding } from "../types";

export interface HeroProps {
  wedding: ResolvedWedding;
  guestLine: ReactNode;
  revealed: boolean;
}

/**
 * A theme can replace the opening hero with its own layout, so every design
 * feels like its own world while dates, language, RSVP and calendar logic stay shared.
 */
export interface ThemeOverrides {
  Hero?: ComponentType<HeroProps>;
}
