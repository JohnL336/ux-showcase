// Small pieces used on several screens.
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import FlagIcon from '@mui/icons-material/Flag';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { isWaiting, leftText, LIMIT, notConfirmed, type Person, type Tx } from './data';

// One "label: value" line.
export function Line({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography variant="body2">{label}</Typography>
      <Typography variant="subtitle2" component="p" sx={{ textAlign: 'right' }}>
        {value}
      </Typography>
    </Box>
  );
}

// Status is always an icon plus words, never colour alone.
// Disputed is filled, waiting is outlined, an ordinary confirmed payment is only text unless "chip" is set.
export function StatusChips({ t, viewer, chip }: { t: Tx; viewer: Person; chip?: boolean }) {
  const missing = notConfirmed(t);
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {t.dispute && <Chip size="small" color="warning" icon={<FlagIcon />} label={`Disputed by ${t.dispute.by === viewer ? 'you' : t.dispute.by}`} />}
      {isWaiting(t) && (
        <Chip
          size="small"
          color="primary"
          variant="outlined"
          icon={<HourglassEmptyIcon />}
          label={t.dispute ? 'Confirmation on hold' : missing.includes(viewer) ? 'Needs your confirmation' : `Waiting for ${missing.join(' and ')}`}
        />
      )}
      {!t.dispute && !isWaiting(t) &&
        (chip ? (
          <Chip size="small" color="success" icon={<CheckCircleOutlinedIcon />} label={t.amount > LIMIT ? 'Confirmed by both' : 'Confirmed'} />
        ) : (
          <Typography variant="subtitle2" component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'success.main' }}>
            <CheckCircleOutlinedIcon fontSize="small" /> {t.amount > LIMIT ? 'Confirmed by both' : 'Confirmed'}
          </Typography>
        ))}
    </Box>
  );
}

// "$40 over" with a warning sign, or "$200 left".
export function Left({ left }: { left: number }) {
  return (
    <Typography component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600, whiteSpace: 'nowrap', color: left < 0 ? 'secondary.main' : 'text.primary' }}>
      {left < 0 && <WarningAmberIcon fontSize="small" />}
      {leftText(left)}
    </Typography>
  );
}

// Over budget is also striped, so it shows without colour.
export function Bar({ spent, budget, label }: { spent: number; budget: number; label: string }) {
  const percent = budget > 0 ? Math.min(100, (spent / budget) * 100) : spent > 0 ? 100 : 0;
  return (
    <LinearProgress
      variant="determinate"
      value={percent}
      color={spent > budget ? 'secondary' : 'primary'}
      aria-label={label}
      sx={spent > budget ? { '& .MuiLinearProgress-bar': { backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.45) 0 4px, transparent 4px 8px)' } } : undefined}
    />
  );
}

const RIGHTS = [
  { who: 'Both of you', can: ['Add transactions', 'Edit categories', 'Dispute a payment'] },
  { who: 'Only Olivia', can: ['Change monthly budgets'] },
  { who: 'Needs you both', can: ['Payments above $150'] },
];

// Who may do what, in plain words. It only reports.
export function Permissions({ viewer }: { viewer: Person }) {
  return (
    <Box component="section" aria-labelledby="perm-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box>
        <Typography variant="h6" component="h2" id="perm-title">
          Who can do what
        </Typography>
        <Typography variant="caption">You are viewing as {viewer}.</Typography>
      </Box>
      {RIGHTS.map((group) => (
        <Box key={group.who}>
          <Typography variant="overline" component="h3">
            {group.who}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {group.can.map((item) => (
              <Typography key={item} component="li" variant="body2">
                {item}
              </Typography>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
