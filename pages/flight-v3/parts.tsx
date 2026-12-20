import type { ReactNode } from 'react';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { AIRLINE, CHANGE_FEE, usd, OUTBOUND, signedUsd, totalFor, type Flight, type Option } from './data';

// One "label: value" line.
export function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography sx={{ color: 'text.secondary', ...(bold && { fontWeight: 600 }) }}>{label}</Typography>
      <Typography sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}

// One flight: a heading, the route, the date and the flight details.
// On the right: a status chip or a button, with an optional short note under it.
export function FlightRow({ heading, flight, chip, action, note, children }: { heading: string; flight: Flight; chip?: ReactNode; action?: ReactNode; note?: string; children?: ReactNode }) {
  const stacked = Boolean(action || note);
  return (
    <Box
      component="section"
      aria-label={heading}
      sx={{
        display: 'grid',
        columnGap: 2,
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gridTemplateRows: 'auto 1fr',
        // Phone: a lone chip stays beside the heading; a chip or button with a note moves under the flight.
        gridTemplateAreas: {
          xs: stacked ? '"heading heading" "body body" "side side"' : '"heading side" "body body"',
          sm: '"heading side" "body side"',
        },
        alignItems: 'start',
      }}
    >
      <Typography variant="h6" component="h2" sx={{ gridArea: 'heading', mb: 1 }}>
        {heading}
      </Typography>
      {/* The block is right-aligned and sits halfway down the section. */}
      <Box sx={{ gridArea: 'side', justifySelf: 'end', alignSelf: stacked ? 'center' : { xs: 'start', sm: 'center' }, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, textAlign: 'right', width: stacked ? 200 : 'auto', mt: stacked ? { xs: 2, sm: 0 } : 0 }}>
        {chip}
        {action}
        {note && (
          <Typography variant="caption" component="p">
            {note}
          </Typography>
        )}
      </Box>
      <Box sx={{ gridArea: 'body' }}>
        <Typography variant="h5" component="p" sx={{ color: 'primary.main' }}>
          {flight.fromCode} {flight.departs} → {flight.toCode} {flight.arrives}
        </Typography>
        <Typography variant="subtitle1" component="p">
          {flight.date} · {flight.from} to {flight.to}
        </Typography>
        <Typography variant="subtitle1" component="p" sx={{ color: 'text.secondary' }}>
          {AIRLINE} {flight.number} · {flight.duration} · Direct
        </Typography>
        {children}
      </Box>
    </Box>
  );
}

// The outbound flight: "Locked" chip with the reason under it. It has no buttons at all.
export function LockedOutbound() {
  return (
    <FlightRow
      heading="Outbound"
      flight={OUTBOUND}
      chip={<Chip size="small" icon={<LockOutlinedIcon />} label="Locked" />}
      note={`Cannot be changed: ${AIRLINE}’s change rules for this booking cover the return flight only.`}
    />
  );
}

// Change fee, fare difference and total, in that order.
export function PriceBreakdown({ option, totalLabel = 'Total to pay' }: { option: Option; totalLabel?: string }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Line label="Change fee" value={usd(CHANGE_FEE)} />
      <Line label={option.difference < 0 ? 'Fare difference (cheaper fare)' : 'Fare difference (dearer fare)'} value={signedUsd(option.difference)} />
      <Divider />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
        <Typography variant="h6" component="p">
          {totalLabel}
        </Typography>
        <Typography variant="h6" component="p">
          {usd(totalFor(option))}
        </Typography>
      </Box>
    </Box>
  );
}
