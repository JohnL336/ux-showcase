import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import type { ReactNode } from 'react';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { ASSUMPTIONS, MANAGER, RULES, TRIP } from './data';

export type Screen = 'overview' | 'review' | 'summary';

const menu = [
  { screen: 'overview', label: 'Overview' },
  { screen: 'review', label: 'Review' },
  { screen: 'summary', label: 'Summary' },
] as const;

type Props = { screen: Screen; title: string; onGo: (screen: Screen) => void; children: ReactNode };

function Notes({ title, items }: { title: string; items: string[] }) {
  return (
    <Box>
      <Typography variant="subtitle2" component="h2">
        {title}
      </Typography>
      <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
        {items.map((item) => (
          <Typography key={item} component="li" variant="caption">
            {item}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

// The page around every screen: a teal top bar, the title, then one 12-column area.
function AppShell({ screen, title, onGo, children }: Props) {
  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: { xs: 2, md: 6 }, py: 2, maxWidth: 1200, mx: 'auto' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <AccountBalanceWalletOutlinedIcon />
            <Typography variant="h6" component="p">
              Team expenses
            </Typography>
          </Box>

          <Box component="nav" aria-label="Main menu" sx={{ display: 'flex', gap: 1, order: { xs: 3, md: 0 }, width: { xs: '100%', md: 'auto' } }}>
            {menu.map((item) => (
              <Button
                key={item.screen}
                color="inherit"
                aria-current={screen === item.screen ? 'page' : undefined}
                onClick={() => onGo(item.screen)}
                // All three are ghost buttons of the same size. The open one only gets a soft fill, so nothing moves.
                sx={(theme) => ({
                  flex: { xs: 1, md: 'none' },
                  px: 2,
                  bgcolor: screen === item.screen ? alpha(theme.palette.primary.contrastText, 0.16) : 'transparent',
                  '&:hover': { bgcolor: alpha(theme.palette.primary.contrastText, screen === item.screen ? 0.22 : 0.08) },
                })}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'secondary.main' }}>J</Avatar>
            <Typography variant="subtitle1" component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {MANAGER}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 }, maxWidth: 1200, width: '100%', mx: 'auto' }}>
        <Box sx={{ mb: 5 }}>
          {/* The way back sits above the title of the review screen. */}
          {screen === 'review' && (
            <Button startIcon={<ArrowBackIcon />} onClick={() => onGo('overview')} sx={{ ml: -1, mb: 1 }}>
              All expenses
            </Button>
          )}
          <Typography variant="h4" component="h1" gutterBottom>
            {title}
          </Typography>
          <Typography>{TRIP} · 1–3 December 2026</Typography>
        </Box>
        {children}
      </Box>

      {/* The company rules and the prototype notes always sit at the very bottom. */}
      <Divider />
      <Box component="footer" sx={{ px: { xs: 2, md: 6 }, pt: 3, pb: 4, maxWidth: 1200, width: '100%', mx: 'auto' }}>
        <LayoutGridSwitch />
        <Grid container columns={12} spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Notes title="Reimbursement rules" items={RULES} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Notes title="Assumptions in this prototype" items={ASSUMPTIONS} />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default AppShell;
