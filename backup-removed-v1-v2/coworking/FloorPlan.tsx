import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { freeTimes, space, spaces } from './data';
import type { SpaceId, Taken } from './data';
import { STRIPES } from './Timeline';

// Where each space sits on the drawing, in percent of its width and height.
const areas: Record<SpaceId, { left: number; top: number; width: number; height: number }> = {
  room: { left: 2, top: 4, width: 30, height: 92 },
  booth: { left: 76, top: 4, width: 22, height: 44 },
  desk: { left: 36, top: 36, width: 36, height: 60 },
};

type Props = { selected: SpaceId; onSelect: (id: SpaceId) => void; taken: Taken[] };

function FloorPlan({ selected, onSelect, taken }: Props) {
  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          height: { xs: 200, sm: 240 },
          borderRadius: 1,
          backgroundImage: 'radial-gradient(#d9dce1 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <Box sx={{ position: 'absolute', left: '36%', top: '4%', width: '36%', height: '24%', border: '2px solid #cfd3d9', borderRadius: 1, display: 'grid', placeItems: 'center', bgcolor: '#fff' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Kitchen
          </Typography>
        </Box>
        <Box sx={{ position: 'absolute', left: '76%', top: '56%', width: '22%', height: '40%', border: '2px solid #cfd3d9', borderRadius: 1, display: 'grid', placeItems: 'center', bgcolor: '#fff' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Entrance
          </Typography>
        </Box>

        {spaces.map((s) => {
          const area = areas[s.id];
          const free = freeTimes(s.id, taken).length > 0;
          const isSelected = selected === s.id;
          return (
            <ButtonBase
              key={s.id}
              onClick={() => onSelect(s.id)}
              aria-pressed={isSelected}
              focusRipple
              sx={{
                position: 'absolute',
                left: `${area.left}%`,
                top: `${area.top}%`,
                width: `${area.width}%`,
                height: `${area.height}%`,
                flexDirection: 'column',
                gap: 0.5,
                p: 0.5,
                borderRadius: 1,
                border: '2px solid',
                borderColor: isSelected ? 'primary.main' : '#cfd3d9',
                boxShadow: isSelected ? '0 0 0 3px rgba(255,122,69,0.3)' : 'none',
                background: free ? '#fff' : STRIPES,
                '&.Mui-focusVisible': { outline: '3px solid #1f1f22' },
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  border: '2px solid #17181c',
                  bgcolor: free ? s.color : '#d5d8dd',
                  borderRadius: s.id === 'desk' ? '50%' : 1,
                }}
              />
              <Typography variant="caption" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {s.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.2 }}>
                {!free ? 'Just booked' : s.quiet ? 'Quiet' : 'Shared'}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
      <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
        Press a space on the plan to see its details. {space(selected).name} is selected.
      </Typography>
    </Box>
  );
}

export default FloorPlan;
