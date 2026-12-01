import type { Metadata } from "next";
import { Suspense } from "react";
import { getWedding } from "@/content/get-wedding";
import { formatDate } from "@/engine/lib/dates";
import { sanitizeGuest } from "@/engine/lib/guest";
import type { Lang, ResolvedWedding } from "@/engine/types";
import type { StoryGuest } from "@/story/guest";
import { StoryApp } from "@/story/StoryApp";

type Params = Record<string, string | string[] | undefined>;
type SearchParams = Promise<Params>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Longer free text (the memory line) gets the same cleaning with a wider cap. */
function cleanLine(raw: string | string[] | undefined, max = 160) {
  const v = one(raw);
  if (!v) return null;
  const s = v.normalize("NFC").replace(/[\u0000-\u001F\u007F<>{}[\]`$\\]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  return s || null;
}

/**
 * Demo personalisation from the link:
 * `?to=Ramesh Sharma ji&rel=Mama ji&f=1&s=4&e=haldi,vivah&lang=hi&role=...&mem=...&y=2004`
 * Client weddings load a stored guest behind an unguessable token instead.
 */
function guestFrom(params: Params, w: ResolvedWedding): StoryGuest {
  const seats = Number.parseInt(one(params.s) ?? "", 10);
  const ids = new Set(w.events.map((e) => e.id));
  const events = (one(params.e) ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => ids.has(x));
  const year = (one(params.y) ?? "").match(/^(19|20)\d{2}$/)?.[0] ?? null;
  return {
    name: sanitizeGuest(params.to),
    relation: sanitizeGuest(params.rel),
    family: one(params.f) === "1",
    seats: Number.isFinite(seats) && seats > 0 ? Math.min(seats, 20) : null,
    events: events.length ? events : null,
    role: sanitizeGuest(params.role),
    memory: cleanLine(params.mem),
    year,
  };
}

/** The guest's language first, when the link names one this wedding offers. */
function withLang(w: ResolvedWedding, raw: string | undefined): ResolvedWedding {
  const l = raw as Lang | undefined;
  if (!l || !w.languages.includes(l) || w.languages[0] === l) return w;
  return { ...w, languages: [l, ...w.languages.filter((x) => x !== l)] };
}

/** WhatsApp previews read these tags: the invite is addressed to the guest. */
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const w = await getWedding();
  const params = await searchParams;
  const guest = sanitizeGuest(params.to);
  const call = sanitizeGuest(params.rel) ?? guest;
  const names = `${w.couple.a.short.en} and ${w.couple.b.short.en}`;
  const title = call ? `${call}, this one is for you: ${names}` : `${names}: you are invited`;
  const description = `${formatDate(w.weddingDate, "en", { weekday: true })}, ${w.city.en}. Open your invitation.`;
  const image = guest ? `/api/og?to=${encodeURIComponent(guest)}` : "/api/og";
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: names }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

async function PersonalInvite({ searchParams }: { searchParams: SearchParams }) {
  const [w, params] = await Promise.all([getWedding(), searchParams]);
  return <StoryApp wedding={withLang(w, one(params.lang))} guest={guestFrom(params, w)} />;
}

/** Plain dark ground while the guest's name streams in, so a wrong name never flashes. */
const Blank = () => <div className="invite" />;

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<Blank />}>
      <PersonalInvite searchParams={searchParams} />
    </Suspense>
  );
}
