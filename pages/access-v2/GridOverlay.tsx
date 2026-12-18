import Box from '@mui/material/Box';

// Draws the layout grid over the page in 1px red lines: 4 columns on phones, 8 on tablets,
// 12 on desktop. It lets clicks through.
// `gutter` is the same width and side space the page itself uses, so the lines match.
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
          // The gaps match the page: 32px, or 16px on phones.
          columnGap: { xs: 2, md: 4 },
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
