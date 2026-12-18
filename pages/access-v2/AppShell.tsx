import { useState } from 'react';
import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { ASSUMPTIONS, PROJECT } from './data';
import GridOverlay from './GridOverlay';

export type Section = 'members' | 'roles' | 'invite';

const SECTIONS = [
  { id: 'members', label: 'Members' },
  { id: 'roles', label: 'Roles' },
  { id: 'invite', label: 'Invite' },
] as const;

type Props = {
  section: Section | null;
  title: string;
  subtitle: string;
  onGo: (section: Section) => void;
  children: ReactNode;
};

// The page around every screen: a green top bar with the menu, the title, then one 12-column area.
// The assumptions are the prototype notes, at the very bottom.
function AppShell({ section, title, subtitle, onGo, children }: Props) {
  const [showGrid, setShowGrid] = useState(false);
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Button
        variant="contained"
        color="secondary"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        sx={{ position: 'absolute', left: -9999, zIndex: 'tooltip', '&.Mui-focusVisible': { left: 8, top: 44 } }}
      >
        Skip to content
      </Button>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 3, pt: 2 }}>
          <Typography variant="h6" component="p">
            northlight studio
          </Typography>
          <Avatar sx={{ bgcolor: 'primary.contrastText', color: 'primary.main' }} title="Signed in as Chris, project admin">
            C
          </Avatar>
          <Tabs
            component="nav"
            aria-label="Sections"
            value={section ?? false}
            textColor="inherit"
            slotProps={{ indicator: { sx: { bgcolor: 'primary.contrastText' } } }}
            sx={{ order: 3, flexBasis: '100%', ml: -2 }}
          >
            {SECTIONS.map((s) => (
              <Tab key={s.id} value={s.id} label={s.label} onClick={() => onGo(s.id)} sx={{ '&:not(.Mui-selected)': { opacity: 0.8 } }} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none', ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Box sx={{ mb: 5 }}>
          <Typography>{subtitle}</Typography>
          <Typography variant="h4" component="h1" id="page-title" tabIndex={-1} sx={{ outline: 'none' }}>
            {title}
          </Typography>
        </Box>
        {children}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <FormControlLabel control={<Switch checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />} label="Show layout grid" sx={{ display: 'flex', mb: 1 }} />
        {showGrid && <GridOverlay gutter={gutter} />}
        <Typography variant="subtitle2" component="h2">
          Prototype notes · {PROJECT}
        </Typography>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {ASSUMPTIONS.map((a) => (
            <Typography key={a} component="li" variant="caption">
              {a}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
