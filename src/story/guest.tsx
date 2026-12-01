"use client";

/**
 * The guest this invite is made for. Samples read it from the link
 * (`?to=&rel=&f=&s=&e=&role=&mem=&y=`); client weddings load a stored guest behind a token.
 * Shared by every design: keep identical across sites.
 */
import { createContext, useContext, type ReactNode } from "react";

export interface StoryGuest {
  /** As the family writes it: "Ramesh Sharma ji". */
  name: string | null;
  /** How the family calls them: "Mama ji". Used in every personal line when present. */
  relation: string | null;
  /** Invited with their family. */
  family: boolean;
  /** Seats kept for this link; null shows the open reply form. */
  seats: number | null;
  /** Event ids on this link; null means every function. */
  events: string[] | null;
  /** Their title at the wedding: "Chief Naach Officer, Sangeet". */
  role: string | null;
  /** One line the family wrote about them, and the year of that memory. */
  memory: string | null;
  year: string | null;
}

export const NO_GUEST: StoryGuest = {
  name: null,
  relation: null,
  family: false,
  seats: null,
  events: null,
  role: null,
  memory: null,
  year: null,
};

const GuestContext = createContext<StoryGuest>(NO_GUEST);

export function GuestProvider({ guest, children }: { guest: StoryGuest; children: ReactNode }) {
  return <GuestContext.Provider value={guest}>{children}</GuestContext.Provider>;
}

export function useGuest() {
  return useContext(GuestContext);
}

/** What the family calls this guest in a sentence: the relation if given, else the name. */
export function callName(g: StoryGuest) {
  return g.relation ?? g.name;
}

/** Fills `{call}`, `{name}`, `{seats}`, `{time}` style slots. Missing values become empty. */
export function fill(template: string, vars: Record<string, string | number | null | undefined>) {
  return template
    .replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""))
    .replace(/\s+([,.।؟])/g, "$1")
    .replace(/^[,.\s]+/, "")
    .trim();
}
