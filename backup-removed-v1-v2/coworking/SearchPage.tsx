import { useState } from 'react';
import type { ReactNode } from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import DeskIcon from '@mui/icons-material/Desk';
import VideoCameraFrontIcon from '@mui/icons-material/VideoCameraFront';
import WarningIcon from '@mui/icons-material/Warning';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { CALL_STARTS, DATE, checkCall, euro, freeTimes, monitorText, range, recommended, space, spaces, time } from './data';
import type { CallCheck, PlanId, Space, SpaceId, Taken } from './data';
import FloorPlan from './FloorPlan';
import Heading from './Heading';
import Timeline from './Timeline';

const planFor: Record<SpaceId, PlanId> = { desk: 'desk', booth: 'booth', room: 'room' };
const icons: Record<SpaceId, typeof DeskIcon> = { desk: DeskIcon, booth: VideoCameraFrontIcon, room: MeetingRoomIcon };

// A tick or a warning, always with words, so it does not rely on colour.
function Mark({ good, text }: { good: boolean; text: string }) {
  const Icon = good ? CheckCircleIcon : WarningIcon;
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
      <Icon fontSize="small" color={good ? 'success' : 'warning'} />
      <Typography variant="body2">{text}</Typography>
    </Box>
  );
}

const callText: Record<CallCheck['state'], string> = { ok: 'Fits', noisy: 'Free, but noisy', outside: 'Slot ends too soon', taken: 'Not free' };

const hoursText = (s: Space, taken: Taken[]) => freeTimes(s.id, taken).map(range).join(' and ') || 'Just booked';

type Props = { length: number; taken: Taken[]; onPlan: (id: PlanId) => void };

// Frame 1: search results and comparison.
function SearchPage({ length, taken, onPlan }: Props) {
  const best = recommended(length, taken);
  const [selected, setSelected] = useState<SpaceId>(best?.lines[0].space ?? 'booth');
  const detail = space(selected);
  const DetailIcon = icons[selected];
  const detailFree = freeTimes(selected, taken).length > 0;

  const rows: { label: string; cell: (s: Space) => ReactNode }[] = [
    { label: 'Price', cell: (s) => <Typography variant="body2"><b>{euro(s.price)}</b> per {s.unit}</Typography> },
    { label: 'Noise', cell: (s) => <Mark good={s.quiet} text={s.noise} /> },
    { label: 'Monitor', cell: (s) => <Mark good={s.monitor} text={monitorText(s)} /> },
    { label: 'Wi-Fi', cell: () => <Mark good text="Included" /> },
    { label: 'Free on Wednesday', cell: (s) => <Typography variant="body2">{hoursText(s, taken)}</Typography> },
    ...CALL_STARTS.map((start, i) => ({
      label: `Call ${i + 1} at ${time(start)}`,
      cell: (s: Space) => {
        const call = checkCall(s.id, i, length, taken);
        return <Mark good={call.state === 'ok'} text={callText[call.state]} />;
      },
    })),
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 300px' }, gap: 2, alignItems: 'start' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        {best ? (
          <Alert
            severity="success"
            icon={false}
            sx={{ alignItems: 'center', flexWrap: 'wrap', py: 1.5, px: 2.5, bgcolor: 'background.paper', color: 'text.primary', borderLeft: 4, borderColor: 'primary.main', '& .MuiAlert-message': { flex: '1 1 240px' }, '& .MuiAlert-action': { pt: 0 } }}
            action={
              <Button variant="contained" onClick={() => onPlan(best.id)}>
                Plan this · {euro(best.total)}
              </Button>
            }
          >
            <b>Best fit for your calls: {best.title}.</b> The cheapest way to be somewhere quiet for both{best.gap ? '' : ' and keep a seat all day'}.
            {best.lines.every((l) => l.space !== 'desk') && ' Trade-off: no external monitor.'}
          </Alert>
        ) : (
          <Alert severity="warning">No arrangement covers both calls with calls of this length. Try a shorter call length above.</Alert>
        )}

        <Card sx={{ p: 2.5 }}>
          <Heading>Floor plan</Heading>
          <FloorPlan selected={selected} onSelect={setSelected} taken={taken} />
        </Card>

        <Card sx={{ p: 2.5 }}>
          <Heading>When is each space free?</Heading>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
            Coloured bars can be booked, striped time cannot. Dashed boxes are your video calls.
          </Typography>
          <Timeline
            length={length}
            rows={spaces.map((s) => ({
              key: s.id,
              label: <Typography variant="body2">{s.name}</Typography>,
              description: `${s.name}: ${hoursText(s, taken)}`,
              blocks: freeTimes(s.id, taken).map((times) => ({ times, color: s.color, text: '' })),
            }))}
          />
        </Card>

        <Card>
          <Box sx={{ p: 2.5, pb: 0 }}>
            <Heading>Side by side</Heading>
          </Box>
          <TableContainer>
            {/* On phones the four columns are tightened so all three spaces fit without swiping. */}
            <Table
              size="small"
              sx={{
                minWidth: { sm: 600 },
                tableLayout: 'fixed',
                '& .MuiTableCell-root': { px: { xs: 0.75, sm: 2 }, fontSize: { xs: 12, sm: 'inherit' }, overflowWrap: 'break-word' },
                '& .MuiTableCell-root *': { fontSize: { xs: 12, sm: undefined } },
                '& .MuiTableCell-root > div': { flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'flex-start' },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { xs: 66, sm: 130 } }} />
                  {spaces.map((s) => (
                    <TableCell key={s.id} sx={{ fontWeight: 700 }}>
                      {s.name}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell component="th" scope="row" sx={{ color: 'text.secondary' }}>
                      {row.label}
                    </TableCell>
                    {spaces.map((s) => (
                      <TableCell key={s.id} sx={{ bgcolor: s.id === selected ? '#fbf1ec' : 'transparent', verticalAlign: 'top' }}>
                        {row.cell(s)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Box>

      <Card component="aside" aria-label="Workspace details" sx={{ position: { lg: 'sticky' }, top: { lg: 16 } }}>
        <Box sx={{ height: 120, bgcolor: detail.color, display: 'grid', placeItems: 'center' }}>
          <DetailIcon sx={{ fontSize: 56 }} />
        </Box>
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box>
            <Typography variant="h2">{detail.name}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {detail.seats} · {euro(detail.price)} per {detail.unit}
            </Typography>
          </Box>
          <Typography variant="body2">{detail.about}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            <Chip size="small" label="Wi-Fi" />
            <Chip size="small" label={detail.quiet ? 'Quiet' : 'Shared area'} />
            <Chip size="small" label={monitorText(detail)} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Free on {DATE}
            </Typography>
            <Typography variant="body2">{hoursText(detail, taken)}</Typography>
          </Box>
          <Button variant="contained" size="large" fullWidth disabled={!detailFree} onClick={() => onPlan(planFor[selected])}>
            {detailFree ? `Plan with ${detail.name.toLowerCase()}` : 'Just booked'}
          </Button>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Nothing is booked yet. On the next step you can combine spaces and see the total.
          </Typography>
        </Box>
      </Card>
    </Box>
  );
}

export default SearchPage;
