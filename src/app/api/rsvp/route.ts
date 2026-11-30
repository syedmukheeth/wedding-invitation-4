import { z } from "zod";

const RsvpSchema = z.object({
  name: z.string().trim().min(1).max(80),
  attending: z.boolean(),
  guests: z.number().int().min(0).max(20),
  events: z.array(z.string().max(40)).max(12),
  message: z.string().max(500).default(""),
  /** Honeypot: real people never fill this. */
  website: z.string().max(200).default(""),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  const parsed = RsvpSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (parsed.data.website) {
    return Response.json({ ok: true });
  }

  // Sample site: replies are not stored, and no guest details are logged.
  // Client sites forward the reply to the couple's Google Sheet (see the wedding-invite-engine skill).
  console.info("[rsvp] sample reply", {
    attending: parsed.data.attending,
    guests: parsed.data.guests,
    events: parsed.data.events.length,
  });
  return Response.json({ ok: true, stored: false });
}
