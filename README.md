# Wedding Invitation 4: Kalyanam

A wedding invitation website for a Telugu wedding in Hyderabad, shaped like a subhalekha. This is a sample invitation with a fictional couple, Chi. Karthik and Chi. La. Sau. Sravya.

**What a guest sees**
- **The thera.** At a Telugu wedding a cloth is held between the bride and groom until the muhurtham. Here a real red silk with a gold zari border fills the screen; the guest taps and it is lowered, with turmeric rice falling as it goes.
- **The subhalekha.** Paper, a mango leaf thoranam, the opener శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు, a muggu that draws itself behind the names, turmeric on the corners, and the sumuhurtham in kumkum.
- **Their own name.** `?to=Sharma%20Family` prints "Dear Sharma Family" on the thera and in the hero. The WhatsApp link preview shows it too, via `/api/og`.
- **English and Telugu**, switched from the floating button.
- **The sumuhurtham.** A pinned scroll scene on Pochampally ikat and pearls: Jeelakarra Bellam, the three knots drawn in turmeric thread, then talambralu, where the guest taps anywhere to throw turmeric rice and pearls.
- **The details.** Countdown to the muhurtham, Pellikuthuru, Sangeet, Vivaham and Reception with times and dress codes, Add to calendar, directions, travel notes and RSVP.

**Design rules**
- Palette: olive, brick and paper. One kumkum accent; mango leaf green for the thoranam only. No glows, no gradient text.
- Ramaraja for names and headings, Anek Telugu for reading, both scripts. No italics.
- No dashes in any copy.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Where things are

| Path | What |
|---|---|
| `src/content/wedding.ts` | All names, dates, events and copy (English and Telugu) |
| `src/theme/` | This design's intro (thera), hero (subhalekha and muggu), sumuhurtham scene and ornaments |
| `src/engine/` | Shared invite engine (sections, dates, language, music, RSVP) |
| `src/app/api/` | `og` link preview, `ics` calendar files, `rsvp` replies (sample mode: not stored) |
| `public/photos/` | Optimised photographs (see CREDITS.md) |

To turn this into a client's invite, edit `src/content/wedding.ts`. Take the muhurtham, and any tithi, nakshatram or lagnam, from the family priest's letter, and have every Telugu string proofread before delivery.
