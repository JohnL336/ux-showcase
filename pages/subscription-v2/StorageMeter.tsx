import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRO_LIMIT, USED } from './data';

// plan="pro": how full the paid plan is. plan="free": how far over the Free limit the files are.
// compact: a bar twice as tall, the part over the limit striped, and only the limit and the overflow under it
// (the heading above already says how much is used).
function StorageMeter({ plan, compact }: { plan: 'pro' | 'free'; compact?: boolean }) {
  const free = plan === 'free';
  const label = free
    ? `${USED} GB used. Free plan limit ${FREE_LIMIT} GB. ${OVER} GB over the limit.`
    : `${USED} GB of ${PRO_LIMIT} GB used`;

  const filled = (free ? FREE_LIMIT / USED : USED / PRO_LIMIT) * 100;

  return (
    <Box>
      {/* On the Free meter the bar is the part that fits; the orange rest is over the limit. */}
      <LinearProgress
        variant="determinate"
        aria-label={label}
        value={filled}
        sx={{
          height: compact ? 16 : 8,
          bgcolor: free ? 'secondary.main' : 'divider',
          ...(compact && free && {
            backgroundImage: (theme) =>
              `repeating-linear-gradient(135deg, ${theme.palette.secondary.main} 0 4px, ${alpha(theme.palette.secondary.main, 0.35)} 4px 8px)`,
            bgcolor: 'transparent',
          }),
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 1, mt: 1 }}>
        <Typography sx={{ color: 'text.primary' }}>{free ? (compact ? `${FREE_LIMIT} GB` : `${USED} GB used · limit ${FREE_LIMIT} GB`) : label}</Typography>
        <Typography sx={{ color: free ? 'secondary.main' : 'text.primary', fontWeight: 600 }}>{free ? `${OVER} GB over` : `${PRO_LIMIT - USED} GB free`}</Typography>
      </Box>
    </Box>
  );
}

export default StorageMeter;
