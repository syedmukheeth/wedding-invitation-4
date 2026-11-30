import type { Metadata } from "next";
import { Suspense } from "react";
import { getWedding } from "@/content/get-wedding";
import { GuestLine } from "@/engine/components/GuestLine";
import { InviteApp } from "@/engine/components/InviteApp";
import { formatDate } from "@/engine/lib/dates";
import { sanitizeGuest } from "@/engine/lib/guest";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** WhatsApp/Facebook previews read these tags; the guest's name goes into the title and the image. */
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const w = await getWedding();
  const guest = sanitizeGuest((await searchParams).to);
  const names = `${w.couple.a.short.en} & ${w.couple.b.short.en}`;
  const title = guest ? `${guest}, you are invited · ${names}` : `${names} · Wedding invitation`;
  const description = `${formatDate(w.weddingDate, "en", { weekday: true })}, ${w.city.en}. Tap to open your invitation.`;
  const image = guest ? `/api/og?to=${encodeURIComponent(guest)}` : "/api/og";
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: names }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Reads ?to= at request time; streamed into the prerendered shell. */
async function GuestFromParams({ searchParams }: { searchParams: SearchParams }) {
  const name = sanitizeGuest((await searchParams).to);
  return <GuestLine name={name} />;
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const wedding = await getWedding();
  const guestLine = (
    <Suspense fallback={<GuestLine name={null} pending />}>
      <GuestFromParams searchParams={searchParams} />
    </Suspense>
  );
  return <InviteApp wedding={wedding} guestLine={guestLine} />;
}
