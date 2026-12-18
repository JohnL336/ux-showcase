import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import type { Item, Plan, Shipment } from './data';

// Where the numbered stops sit on the drawn route (in the 960 x 320 drawing).
const STOPS = [
  { x: 430, y: 232 },
  { x: 590, y: 152 },
  { x: 790, y: 68 },
];
const ROUTE = 'M350 320 L430 232 C455 205 490 212 530 200 S570 175 590 152 L650 92 C680 66 720 84 790 68 S900 70 960 82';
const PLACE = { home: 'Home', pickup: 'Pickup point', other: 'New address' };

const road = { position: 'absolute', bgcolor: '#ffffff' };
const block = { position: 'absolute', bgcolor: '#dde5fa', borderRadius: 1 };
const glass = { bgcolor: 'rgba(255,255,255,0.9)', borderRadius: '14px', p: 1.5 };

type Props = {
  plan: Plan | null;
  list: Shipment[];
  items: Item[];
  total: number; // items on the original order
  confirmed: boolean;
  onChange: () => void;
};

// The short message in the corner of the map.
function notice({ plan, list, items, total, confirmed }: Props) {
  if (items.length === 0) return { title: 'All items cancelled', text: 'Nothing is left to deliver. The store has not said how refunds work.' };
  if (!plan) {
    const late = items.some((i) => i.delayed) ? ' Your laptop is also delayed, from 9 to 12 December.' : '';
    return { title: `You will miss ${list.length > 1 ? 'both deliveries' : 'this delivery'}`, text: `You are away 9–13 December.${late}` };
  }
  let text = items.length === total ? `All ${total} items are still on your order. Nothing was cancelled.` : `Items still on your order: ${items.length} of ${total}.`;
  if (plan.kind === 'address') text += ' The delivery date is still to be confirmed.';
  if (plan.kind === 'split' && list.some((s) => s.place === 'pickup')) text += ' Check how long the pickup point holds your parcel.';
  return { title: confirmed ? 'Delivery plan updated' : 'Your new plan', text };
}

// The big map card: a drawn map, the route, the key numbers and one alert.
function MapHero(props: Props) {
  const { plan, list, items, onChange } = props;
  const ready = list.filter((s) => s.state === 'ok').reduce((n, s) => n + s.items.length, 0);
  const stops = list.length === 1 ? [STOPS[2]] : [STOPS[0], STOPS[2]];
  const { title, text } = notice(props);

  return (
    <Card sx={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: { md: 320 } }}>
      {/* The map and route are decoration; the same facts are written in the cards. */}
      <Box aria-hidden sx={{ position: { xs: 'relative', md: 'absolute' }, inset: { md: 0 }, height: { xs: 190, md: 'auto' }, overflow: 'hidden', bgcolor: '#eceef5' }}>
        {[8, 30, 52, 74, 92].map((top) => (
          <Box key={`h${top}`} sx={{ ...road, left: '-5%', right: '-5%', top: `${top}%`, height: 7, transform: 'rotate(-5deg)' }} />
        ))}
        {[6, 17, 29, 41, 53, 67, 79, 91].map((left) => (
          <Box key={`v${left}`} sx={{ ...road, top: '-10%', bottom: '-10%', left: `${left}%`, width: 6, transform: 'rotate(16deg)' }} />
        ))}
        <Box sx={{ ...block, left: '44%', top: '12%', width: 90, height: 60 }} />
        <Box sx={{ ...block, left: '82%', top: '30%', width: 110, height: 130 }} />
        <Box sx={{ ...block, left: '66%', top: '68%', width: 70, height: 50 }} />
        <SvgIcon viewBox="0 0 960 320" preserveAspectRatio="none" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', color: 'primary.main' }}>
          <path d={ROUTE} fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </SvgIcon>
        {list.map((s, i) => (
          <Box key={s.key} sx={{ position: 'absolute', left: `${(stops[i].x / 960) * 100}%`, top: `${(stops[i].y / 320) * 100}%` }}>
            <Avatar sx={{ position: 'absolute', transform: 'translate(-50%, -50%)', width: 30, height: 30, fontSize: 13, bgcolor: 'primary.main', boxShadow: '0 0 0 7px rgba(65,105,225,0.22)' }}>
              {i + 1}
            </Avatar>
            <Box sx={{ ...glass, position: 'absolute', top: 24, transform: 'translateX(-50%)', py: 0.25, px: 1, whiteSpace: 'nowrap' }}>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>{PLACE[s.place]} · {s.when.replace('Date not confirmed', 'date not set')}</Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {items.length > 0 && (
        <Box sx={{ ...glass, position: 'relative', alignSelf: { md: 'flex-start' }, width: { md: 270 }, m: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
            <Chip size="small" color="primary" label={`${list.length} deliver${list.length > 1 ? 'ies' : 'y'}`} />
            {items.some((i) => i.delayed) && <Chip size="small" color="primary" variant="outlined" label="1 item delayed" />}
          </Box>
          <Typography variant="caption" component="p">{plan ? 'First arrival:' : 'Next delivery:'}</Typography>
          <Typography component="p" sx={{ fontSize: 26, color: 'primary.main' }}>{list[0].when}</Typography>
          <Typography variant="caption" component="p" id="ready-label" sx={{ mt: 1 }}>Items arriving when you are home:</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Typography component="p" sx={{ fontSize: 26, color: 'primary.main', whiteSpace: 'nowrap' }}>
              {ready}<Box component="span" sx={{ fontSize: 14, color: 'text.primary' }}> of {items.length}</Box>
            </Typography>
            <LinearProgress aria-labelledby="ready-label" variant="determinate" value={(ready / items.length) * 100} sx={{ flex: 1 }} />
          </Box>
          <Button variant={plan ? 'outlined' : 'contained'} onClick={onChange}>{plan ? 'Change again' : 'Change delivery'}</Button>
        </Box>
      )}

      <Box role="status" sx={{ ...glass, display: 'flex', gap: 1.5, position: { xs: 'relative', md: 'absolute' }, right: { md: 12 }, bottom: { md: 12 }, width: { md: 300 }, m: { xs: 1.5, md: 0 }, mt: { xs: 0 }, border: 1, borderColor: 'divider' }}>
        <Avatar sx={{ bgcolor: !plan && items.length > 0 ? 'error.main' : 'primary.main', width: 28, height: 28 }}><NotificationsNoneIcon fontSize="small" /></Avatar>
        <Box>
          <Typography variant="h3" component="p">{title}</Typography>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{text}</Typography>
        </Box>
      </Box>
    </Card>
  );
}

export default MapHero;
