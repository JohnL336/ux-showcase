import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';

// Stays on when a screen change redraws the footer. Reloading the page turns it off.
let remembered = false;
const SHOW: boolean = false;

// The "Show layout grid" switch for the prototype settings at the bottom of a page.
// It draws the grid over the page in 1px red lines: 4 columns on phones, 8 on tablets,
// 12 on desktop. The lines follow the width of <main> (or of an element marked data-grid-frame,
// for a page whose side menu is part of the grid), and they let clicks through.
function LayoutGridSwitch() {
  const [on, setOn] = useState(remembered);
  const [area, setArea] = useState({ left: 0, width: 0, paddingLeft: '0px', paddingRight: '0px' });
  // A page with the 24px tablet gap marks <main> with data-grid-sm="3".
  const [smGap, setSmGap] = useState(2);

  useEffect(() => {
    remembered = on;
    const main = document.querySelector('[data-grid-frame]') ?? document.querySelector('main');
    if (!on || !main) return;
    const measure = () => {
      const box = main.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(main);
      setArea({ left: box.left, width: box.width, paddingLeft, paddingRight });
      setSmGap(Number(main.getAttribute('data-grid-sm') ?? 2));
    };
    // Observing also measures once straight away.
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [on]);

  // Hidden on all prototypes for now. Set SHOW to true to bring the switch back.
  if (!SHOW) return null;

  return (
    <>
      <FormControlLabel control={<Switch checked={on} onChange={(e) => setOn(e.target.checked)} />} label="Show layout grid" sx={{ display: 'flex', mb: 1 }} />
      {on && (
        <Box aria-hidden sx={{ position: 'fixed', top: 0, bottom: 0, boxSizing: 'border-box', pointerEvents: 'none', zIndex: 'tooltip' }} style={area}>
          <Box
            sx={{
              height: '100%',
              boxSizing: 'border-box',
              // The side space is copied from the page. Gaps: 16px on phones, 32px on desktop.
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', sm: 'repeat(8, minmax(0, 1fr))', md: 'repeat(12, minmax(0, 1fr))' },
              columnGap: { xs: 2, sm: smGap, md: 4 },
            }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <Box key={i} sx={{ border: '1px solid red', display: { xs: i < 4 ? 'block' : 'none', sm: i < 8 ? 'block' : 'none', md: 'block' } }} />
            ))}
          </Box>
        </Box>
      )}
    </>
  );
}

export default LayoutGridSwitch;
