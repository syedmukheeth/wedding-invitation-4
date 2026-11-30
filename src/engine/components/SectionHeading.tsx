import { Divider } from "@/theme";

/** Section title with the theme's divider. No eyebrow labels: the title carries the section. */
export function SectionHeading({ title, hint, id }: { title: string; hint?: string; id?: string }) {
  return (
    <div className="text-center" data-reveal>
      <h2 id={id} className="pb-1 font-display text-[clamp(40px,9.5vw,64px)] italic leading-[1.1] text-ink">
        {title}
      </h2>
      <Divider className="mx-auto mt-4 w-40 text-gold" />
      {hint ? <p className="mt-4 text-[15px] text-ink-3">{hint}</p> : null}
    </div>
  );
}
