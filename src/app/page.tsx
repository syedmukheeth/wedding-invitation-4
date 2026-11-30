import type { Metadata } from "next";
import { Suspense } from "react";
import { CardApp } from "@/card/CardApp";
import { GuestAddress } from "@/card/GuestAddress";
import { getWedding } from "@/content/get-wedding";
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

/**
 * Demo personalisation: `?to=Ramesh Sharma ji&f=1` writes "सेवा में, Ramesh Sharma ji सपरिवार" on the envelope.
 * Client weddings move to unguessable per-guest links (see the plan's guest system).
 */
async function AddressFromParams({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <GuestAddress name={sanitizeGuest(params.to)} family={params.f === "1"} />;
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const wedding = await getWedding();
  const address = (
    <Suspense fallback={<GuestAddress name={null} family={false} pending />}>
      <AddressFromParams searchParams={searchParams} />
    </Suspense>
  );
  return <CardApp wedding={wedding} address={address} />;
}
