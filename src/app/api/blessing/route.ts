/**
 * A guest's blessing for the couple: a short voice note, a written line, or both.
 * Sample site: nothing is stored and nothing about the guest is logged.
 * Client weddings save it to the wedding's blessings inbox (guest-link system).
 */
const MAX_VOICE = 2_000_000;

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ ok: false, error: "bad_form" }, { status: 400 });
  }
  const voice = form.get("voice");
  const text = String(form.get("text") ?? "").trim();
  if (voice instanceof File && voice.size > MAX_VOICE) {
    return Response.json({ ok: false, error: "too_large" }, { status: 413 });
  }
  if (text.length > 300) return Response.json({ ok: false, error: "too_long" }, { status: 400 });
  if (!(voice instanceof File) && !text) return Response.json({ ok: false, error: "empty" }, { status: 400 });
  return Response.json({ ok: true, stored: false });
}
