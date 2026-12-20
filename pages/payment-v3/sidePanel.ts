import { yellow } from '@mui/material/colors';

// The right column sits on a light shade of the main colour. Its dividers are dark yellow so they stand out.
export const sidePanel = { bgcolor: yellow[100], borderRadius: 2, p: { xs: 2.5, md: 3 }, '& .MuiDivider-root': { borderColor: yellow[700] } };
