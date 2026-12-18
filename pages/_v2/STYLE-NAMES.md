# V2 style names: what to call things when you ask for a change

Only MUI's own names are used (no new tokens). Change a value once and every place that uses the name follows.

## Where to change
- One page's colours, font, weights: `pages/<name>-v2/<name>Theme.ts`
- Rules shared by all 16 pages (chips, alerts, table lines, button heights, white paper, dialog radius): `pages/_v2/withV2Rules.ts`

## Colours (the `palette` part of a page theme)
| Say this | MUI name | What it controls |
|---|---|---|
| Main colour | `primary.main` | main (solid) buttons, top bar, selected things, soft chips |
| Main colour, lighter / darker | `primary.light` / `primary.dark` | made from the main colour automatically (dark is the chip text) |
| Second colour | `secondary.main` | secondary actions (outlined or text buttons), accents |
| Normal text | `text.primary` | body text and headings |
| Lighter text | `text.secondary` | supporting lines, hints. Derived: the page's `text.primary` at 67% (change `0.67` in `withV2Rules.ts`). Only lines marked `sx={{ color: 'text.secondary' }}` use it; `body2` and `caption` are not changed |
| Faded text | `text.disabled` | disabled things |
| Page background | `background.default` | the tinted area behind everything |
| White paper | `background.paper` | main content papers, cards, dialogs |
| Lines | `divider` | lines between sections and table rows. This is the default shade; it gets darker on tinted surfaces (see **Divider colour** below) |
| Error / warning / success / info | `error` `warning` `success` `info` | MUI's own role colours (alerts, status chips). Not set in our themes |

## Divider colour
The `divider` colour in the page theme is the **default shade**. How dark a line is depends on what it sits on:
| Where the line sits | Shade |
|---|---|
| On white (`background.paper`, the main paper, cards, dialogs) | the default `divider` shade (for a MUI palette this is the 100 step, for example `orange[100]`) |
| On the page background (`background.default`) | one shade darker (200 on the same palette) |
| On a tinted div (a box with a tint fill) | two shades darker (300 on the same palette) |

For a page whose colours are hex values, take the same steps on that hue's scale: one and two steps darker than the page's `divider`.

## Text styles (the `typography` part)
| Say this | MUI name | Used for |
|---|---|---|
| Page title | `h4` | page heading |
| Section title | `h5`, `h6` | section headings |
| Strong line | `subtitle1`, `subtitle2` | labels, names |
| Normal text | `body1` | default text |
| Smaller text | `body2` | secondary text |
| Small print | `caption` | notes only |
| Button text | `button` | button labels |
| Font | `fontFamily` | the page's typeface |
| Regular weight | `fontWeightRegular` | thickness of normal text (500 where the font looked thin) |

## Shape and spacing
| Say this | MUI name | What it controls |
|---|---|---|
| Corner style | the word at the bottom of the page theme file, e.g. `export default withV2Rules(meetingTheme, 'pill')` in `pages/<name>-v2/<name>Theme.ts` | set per page, pick one: **square** (0), **subtle** (4), **soft** (8, default), **round** (16), **pill** (24). That number is used by buttons, fields, chips, alerts; the outer papers (white main area, dialogs) use double (0, 8, 16, 32, 48) |
| Space | `spacing` (1 unit = 8 px) | `gap`, `p`, `m` numbers in layouts |

## Our own shared names (in `withV2Rules.ts`)
| Say this | Name | What it controls |
|---|---|---|
| White paper | `mainPaper` | the white panel holding a page's main content |
| Soft chip | `MuiChip` rule | chips: light tint, no border |
| Alert tint | `MuiAlert` rule | role blocks with a light role fill |
| Table lines | `MuiTableCell` and `MuiTableBody` rules | the line under every table row, except the last row |
| Button heights | `MuiButton` rule | small 32, medium 40, large 48 |

## Div stack
Say this: **"make this a div stack"**.
Working example: the first page of `pages/payment-v2/` (`BillingPage.tsx`).

Several sections that **look like one white block** but are separate boxes underneath:
- no gaps between the sections
- a thin full-width divider between each
- rounded corners only at the top of the first and the bottom of the last
- each section is its own box, so it can be moved, removed or added on its own

1. Put the sections in a `Stack` with a divider, in place of the single white paper. Do not set `spacing`.
```tsx
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { mainPaper } from '../_v2/withV2Rules';

// Separate boxes that look like one block: no gaps, and only the outer corners are rounded.
const joined = { bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden', '& > .MuiBox-root': { borderRadius: 0 } };
// One section. `alignSelf: 'stretch'` keeps every section full width (`mainPaper` alone shrinks to its content).
const section = { ...mainPaper, alignSelf: 'stretch' };

<Stack divider={<Divider />} sx={joined}>
  <Box sx={section}>First section</Box>
  <Box component="section" sx={section}>Second section</Box>
  <Box sx={section}>Third section</Box>
</Stack>
```
2. A section that is only a collapsed row (an accordion) needs less space above and below: `sx={{ ...section, py: { xs: 1, md: 2 } }}`.
3. Each direct child must be a `Box`, and no extra `<Divider />` goes inside the sections.
4. Check: all sections are the same width, there are no gaps, and the inner corners are square, on a wide screen and on a phone.

## Layout grid
Say this: **"use the layout grid"** (set up the columns) or **"show the layout grid"** (add the red overlay switch).
Working example: `pages/access-v2/` (`AppShell.tsx`, `GridOverlay.tsx`, `OverviewPage.tsx`).

**Already on all 16 pages.** For a new page, don't copy the overlay code below: put `<LayoutGridSwitch />` (from `_v2/LayoutGridSwitch.tsx`) in the footer, under the divider.

### The measurements
| Part | Value |
|---|---|
| Columns | MUI `Grid`: 4 on phones (under 600 px), 8 on tablets (600–899 px), 12 from 900 px: `columns={{ xs: 4, sm: 8, md: 12 }}` |
| Card direction on tablets | On `sm` (600–899 px, the 8-column layout) a card (div) runs **horizontally**: the media (or the top part) on the left, the bottom part on the right. The two halves are **1:1**: 4 columns each, equal width. On phones and from `md` it is vertical again: `display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr' }` |
| Gap between columns | 16 px on `xs`, 24 px on `sm`, 32 px from `md` up: `<Grid container columns={{ xs: 4, sm: 8, md: 12 }} spacing={{ xs: 2, sm: 3, md: 4 }}>` |
| Left / right split | 8 / 4 from `lg` up (1200 px); stacked below: `size={{ xs: 4, sm: 8, md: 12, lg: 8 }}` and `size={{ xs: 4, sm: 8, md: 12, lg: 4 }}` |
| Page width and side space | `maxWidth: 1200`, centred. Side padding 24 px on `xs`, 32 px on `sm`, 48 px from `md` up: `px: { xs: 3, sm: 4, md: 6 }` |

A `Grid` placed inside another inherits its column count, so give inner ones `columns={12}`.

Left is the main content on white `mainPaper`. Right is a quiet column that only reports (no buttons).

### The red overlay (to check alignment)
- 1 px red outline around each column (4, 8 or 12 by screen width); the gaps stay empty. It lets clicks through.
- A **"Show layout grid"** switch at the bottom of the page, above the prototype notes. **Off when the page loads**: the owner turns it on by hand.

1. In the page's shell component, keep the width and side space in one object, used by the header, main area, footer and overlay:
```tsx
const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 3, sm: 4, md: 6 } };
```
2. Add `GridOverlay.tsx` to the page's folder:
```tsx
import Box from '@mui/material/Box';

function GridOverlay({ gutter }: { gutter: object }) {
  return (
    <Box aria-hidden sx={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 'tooltip' }}>
      <Box
        sx={{
          ...gutter,
          height: '100%',
          boxSizing: 'border-box',
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', sm: 'repeat(8, minmax(0, 1fr))', md: 'repeat(12, minmax(0, 1fr))' },
          columnGap: { xs: 2, sm: 3, md: 4 }, // must match the page's Grid spacing
        }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} sx={{ border: '1px solid red', display: { xs: i < 4 ? 'block' : 'none', sm: i < 8 ? 'block' : 'none', md: 'block' } }} />
        ))}
      </Box>
    </Box>
  );
}

export default GridOverlay;
```
3. In the shell: `const [showGrid, setShowGrid] = useState(false);` and in the footer:
```tsx
<FormControlLabel control={<Switch checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />} label="Show layout grid" />
{showGrid && <GridOverlay gutter={gutter} />}
```
4. Check: turn the switch on at a wide screen. The left area should start and end exactly on columns 1–8, the right on 9–12. At phone and tablet widths both areas span all the columns.

## Accessibility
Say this: **"add the accessibility updates"**. These are the ones the owner approved. Working example: `pages/access-v2/`.

Shared pieces, use these instead of copying code: `_v2/withAccessibility.ts` (field borders, wraps the theme), `_v2/SkipLink.tsx` (put before `<App />` in `main.tsx`), `_v2/useScreenName.ts` (tab name and heading focus, call in `App.tsx`). Already on all 16 pages (access has its own copy).

| Update | How |
|---|---|
| Darker field borders (at least 3:1) | In the page theme, `MuiOutlinedInput` root: `'&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': { borderColor: alpha(textColour, 0.55) }` (`accessTheme.ts`) |
| "Skip to content" link | A button before the header, off screen (`position: 'absolute', left: -9999`) until it has keyboard focus; it focuses `<main id="main" tabIndex={-1}>` (`AppShell.tsx`) |
| Focus moves to the page heading on a new screen | Heading has `id="page-title" tabIndex={-1} sx={{ outline: 'none' }}`; focus it when the screen name changes, not on first load (`App.tsx`) |
| Browser tab names the screen | Set `document.title` to the screen name and project (`App.tsx`) |
| Wide tables scroll by keyboard | `<TableContainer tabIndex={0} role="region" aria-label="Members table">` |
| Table rows are labelled | First cell of each row: `<TableCell component="th" scope="row">`; group rows: `scope="colgroup"` |
| Search results are announced | An off-screen `<Box role="status">` saying "2 people found" |

**Not wanted:** a thick dark focus ring (tried, too harsh). Keep MUI's stock focus look.

## Example: "make this kind of line lighter"
1. If it is a chosen line, give it `sx={{ color: 'text.secondary' }}` (lighter text).
2. If a whole kind of line (every `caption`, every `body2`) should be lighter, set that style's colour once in `withV2Rules.ts`. Then no page needs editing.
3. To change how light "lighter text" is everywhere, change the `0.67` in `pages/_v2/withV2Rules.ts`. (Setting `text.secondary` in a page theme does nothing: the shared rules replace it.)
