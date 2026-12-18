import { teal } from '@mui/material/colors';

// One colour per row: a 90-degree tetrad from the primary teal (hue 173), so the others sit at
// 263, 353 and 83, each as light as it can be while white text stays readable. The MUI palette has no shades at these
// hues, so they are written as codes.
export const LETTER_COLORS: Record<string, string> = {
  D: teal[800], // your calendar, the primary (#00695c)
  A: '#8957db', // +90: violet
  B: '#d5374a', // +180: crimson
  C: '#597e1b', // +270: olive green
};
