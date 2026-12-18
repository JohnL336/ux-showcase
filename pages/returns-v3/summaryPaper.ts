// The dark paper that holds a table with its heading (the right column of every page).
// The theme's secondary colour is the near-black. The radius is double the main one, like the white main paper.
export const summaryPaper = {
  bgcolor: 'secondary.main',
  color: 'secondary.contrastText',
  borderRadius: 2,
  p: { xs: 2.5, md: 3 },
} as const;
