"use client";

/**
 * The guest this invitation is addressed to. Samples read it from the link
 * (`?to=&rel=&f=&s=&e=&lang=`); client weddings load a stored guest behind a token.
 */
import { createContext, useContext, type ReactNode } from "react";

export interface Visitor {
  /** As the family writes it: "Ramesh Sharma ji". */
  name: string | null;
  /** How the family calls them: "Mama ji". */
  relation: string | null;
  /** Invited with their family. */
  family: boolean;
  /** Seats kept for this link. */
  seats: number | null;
  /** Function ids on this link; null means every function. */
  events: string[] | null;
}

export const NO_VISITOR: Visitor = { name: null, relation: null, family: false, seats: null, events: null };

const VisitorContext = createContext<Visitor>(NO_VISITOR);

export function VisitorProvider({ visitor, children }: { visitor: Visitor; children: ReactNode }) {
  return <VisitorContext.Provider value={visitor}>{children}</VisitorContext.Provider>;
}

export function useVisitor() {
  return useContext(VisitorContext);
}

/** What the family calls this guest in a sentence: the relation if given, else the name. */
export const callName = (v: Visitor) => v.relation ?? v.name;

/** Fills `{call}`, `{name}`, `{seats}`, `{n}` slots. Missing values become empty. */
export function fill(template: string, vars: Record<string, string | number | null | undefined>) {
  return template
    .replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""))
    .replace(/\s+([,.،।؟])/g, "$1")
    .replace(/^[,.،\s]+/, "")
    .trim();
}
