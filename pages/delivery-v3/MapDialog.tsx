import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { POINTS } from './data';

// Where each pickup point sits on the drawing.
const SPOTS: Record<string, { x: number; y: number }> = {
  lockers: { x: 130, y: 70 },
  kiosk: { x: 290, y: 130 },
  desk: { x: 200, y: 190 },
};

// A simple drawn map: a few streets, home, and the pickup point. It is an example, not a real map.
function MapDialog({ pointId, onClose }: { pointId: string | null; onClose: () => void }) {
  const { palette } = useTheme();
  const point = POINTS.find((p) => p.id === pointId);
  const spot = point && SPOTS[point.id];

  return (
    <Dialog open={!!point} onClose={onClose} maxWidth="xs" fullWidth aria-labelledby="map-title">
      {point && spot && (
        <>
          <DialogTitle id="map-title">{point.name}</DialogTitle>
          <DialogContent>
            <Typography gutterBottom>{point.address}</Typography>
            <Box
              component="svg"
              viewBox="0 0 400 240"
              role="img"
              aria-label={`Example map showing ${point.name} and your home`}
              sx={{ display: 'block', width: '100%', borderRadius: 1, bgcolor: 'background.default', my: 1 }}
            >
              <g stroke={palette.divider} strokeWidth="14" fill="none">
                <path d="M0 70H400M0 190H400M70 0V240M200 0V240M330 0V240M0 150L400 110" />
              </g>
              {/* Home */}
              <circle cx="70" cy="190" r="9" fill={palette.text.primary} />
              <text x="86" y="176" fontSize="14" fill={palette.text.primary}>
                Home
              </text>
              {/* The pickup point */}
              <path
                transform={`translate(${spot.x} ${spot.y})`}
                d="M0 0C-5-9-14-15-14-25a14 14 0 1 1 28 0C14-15 5-9 0 0Z"
                fill={palette.primary.main}
              />
              <circle cx={spot.x} cy={spot.y - 25} r="5" fill={palette.primary.contrastText} />
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Example map for this prototype.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'flex-start' }}>
            <Button variant="contained" size="large" onClick={onClose}>
              Close
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export default MapDialog;
