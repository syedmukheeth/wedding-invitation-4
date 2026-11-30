"use client";

import { createContext, useContext, type ReactNode, type RefObject } from "react";
import type { PetalHandle } from "./PetalCanvas";

const FxContext = createContext<RefObject<PetalHandle | null> | null>(null);

export function FxProvider({ petals, children }: { petals: RefObject<PetalHandle | null>; children: ReactNode }) {
  return <FxContext.Provider value={petals}>{children}</FxContext.Provider>;
}

/** Ref to the page-wide petal canvas. Read `.current` at call time, not during render. */
export const usePetalsRef = () => useContext(FxContext);
