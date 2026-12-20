import type { ReactNode } from 'react';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { ASSUMPTIONS, MANAGER, RULES } from './data';
import { gutter } from './layout';

export type Screen = 'overview' | 'review' | 'summary';

const menu = [
  { screen: 'overview', label: 'Expenses' },
  { screen: 'review', label: 'Review' },
  { screen: 'summary', label: 'Summary' },
] as const;

type Props = { screen: Screen; onGo: (screen: Screen) => void; onStartOver: () => void; children: ReactNode };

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

// A white top bar with the brand, the three menu items and who you are.
function AppShell({ screen, onGo, onStartOver, children }: Props) {
  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3 }}>
          <ButtonBase onClick={() => onGo('overview')} sx={{ gap: 1, py: 2, color: 'primary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <AccountBalanceWalletOutlinedIcon />
            <Typography variant="h6" component="span">
              Team expenses
            </Typography>
          </ButtonBase>
          {/* On a phone the menu takes a line of its own under the name. */}
          <Tabs value={screen} onChange={(_, next: Screen) => onGo(next)} variant="fullWidth" aria-label="Main menu" sx={{ order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 360 }, alignSelf: 'flex-end' }}>
            {menu.map((item) => (
              <Tab key={item.screen} value={item.screen} label={item.label} sx={{ minHeight: { sm: 72 } }} />
            ))}
          </Tabs>
          <Avatar title={`Signed in as ${MANAGER}`} sx={{ bgcolor: 'primary.main' }}>
            {MANAGER[0]}
          </Avatar>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {children}
      </Box>

      {/* The company rules and the prototype notes sit at the very bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Button variant="outlined" onClick={onStartOver} sx={{ mb: 2, minHeight: 40 }}>
          Start over
        </Button>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
          <Notes title="Reimbursement rules" items={RULES} />
          <Notes title="Assumptions in this prototype" items={ASSUMPTIONS} />
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
