import { getWedding } from "@/content/get-wedding";
import { buildICS } from "@/engine/lib/dates";

/** Calendar file for one event: /api/ics?event=vivah (iPhone and Mac open it in Calendar). */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("event");
  const w = await getWedding();
  const event = w.events.find((e) => e.id === id);
  if (!event) return new Response("Not found", { status: 404 });

  return new Response(buildICS(w, event, new Date()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${w.id}-${event.id}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
