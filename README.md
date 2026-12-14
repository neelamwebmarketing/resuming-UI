# Resuming website — first draft

Marketing website for the career-readiness platform for IT students (working brand name: `newname`).
Static HTML, CSS and JavaScript. No build step. Libraries load from jsDelivr:
GSAP 3.13 (with ScrollTrigger and SplitText), Lenis 1.3 for smooth scrolling, and Three.js 0.170 for the hero mirror.

## Run locally

Serve the folder (the Three.js module needs http, not file://):

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Structure

```
index.html        Page markup
css/tokens.css    Brand colour tokens (light and dark mode)
css/styles.css    Layout and components
js/main.js        Motion: one hero intro timeline, word reveals, batched card reveals, Lenis smooth scroll
js/mirror3d.js    Three.js footer brand moment: lavender capsule (you) and glass capsule (the role)
images/           Campus and lifestyle photos (AI-generated placeholders, replace with real college photos)
```

## Motion rules

- Animate only transform and opacity; glows are static so nothing repaints while moving.
- One orchestrated hero intro; sections reveal once as they enter; floating tiles pause off-screen.
- Scroll-driven moments: the hero drifts away as the glass capsule closes the gap with the lavender one; the statement fills in word by word; How it works pins on screens 900px+ while the line fills and steps light up; the batch chart grows with scroll; the footer wordmark rises. Phones get simple reveals, no pinning.
- The 3D scene renders only while visible, caps pixel ratio, and falls back to a CSS version without WebGL.
- `prefers-reduced-motion` turns off all motion and smooth scrolling; content is fully visible without JavaScript.

## Brand palette (working, provisional)

| Token | Hex | Use |
|---|---|---|
| Ink | `#17142B` | Text, buttons |
| White | `#FFFFFF` | Background |
| Mist | `#F6F5FA` | Panels, quiet sections |
| Hairline | `#E7E5EE` | Borders |
| Muted text | `#5E5A6E` | Secondary text |
| Lavender (signature) | `#A594FF` | Brand, “you”, career mirror |
| Lavender deep | `#5B47E0` | Links and focus |
| Coral | `#FF8A6B` | Skill gaps |
| Sun | `#FFD04A` | Learning, in progress, streaks |
| Mint | `#5ED69B` | Done, reviewed |
| Success / Warning / Error | `#177A41` / `#9A5A00` / `#C8312B` | Status, always with icon and words |
| Night / Night surface | `#100E1C` / `#1B1830` | Dark mode base |

Rules: brights carry ink text only; readiness never uses red/amber/green; dark mode follows the system setting.

## Open items

- Final brand name, logo and domain (all placeholders).
- Readiness scoring method is not final: all numbers on the page are sample data.
- Real contact address and demo booking flow.
- Replace the AI-generated placeholder photos in `images/` with real photos of students (with their consent).
