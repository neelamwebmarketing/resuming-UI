# Resuming website — first draft

Marketing website for the career-readiness platform for IT students (working brand name: `newname`).
Static HTML, CSS and JavaScript. No build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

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
js/main.js        Career mirror demo and sample batch table
```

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
