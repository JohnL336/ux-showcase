import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import type { ReactNode } from 'react';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CloudIcon from '@mui/icons-material/Cloud';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { SERVICE, USER } from './data';
import { mainPaper } from '../_v2/withV2Rules';

const menu = [
  { label: 'Dashboard', icon: <DashboardOutlinedIcon /> },
  { label: 'My Files', icon: <FolderOutlinedIcon /> },
  { label: 'Calendar', icon: <CalendarMonthOutlinedIcon /> },
  { label: 'Apps', icon: <AppsOutlinedIcon /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon /> },
];

export type Shell = {
  endedNow: boolean; // Professional has already ended, so uploading is suspended
  onHome: () => void;
  onPrototype: (what: string) => void;
};

type Props = { shell: Shell; title: string; subtitle: string; aside: ReactNode; notes?: string[]; back?: ReactNode; children: ReactNode };

function Logo() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <CloudIcon />
      <Typography variant="h6" component="p">
        {SERVICE.split(' ')[0]}
      </Typography>
    </Box>
  );
}

// The page around every screen: a cyan menu on the left, then one 12-column area.
// The main column (8 of 12) holds everything you read and do. The side column (4 of 12) only informs.
function AppShell({ shell, title, subtitle, aside, notes, back, children }: Props) {
  const { onHome, onPrototype } = shell;

  return (
    <Box sx={{ display: 'flex', minHeight: 'calc(100vh - 36px)' }}>
      {/* A narrow rail: icons only. The names show as tooltips and are read out by screen readers. */}
      <Box
        component="nav"
        aria-label="Main menu"
        sx={{ width: 80, flexShrink: 0, display: { xs: 'none', md: 'flex' }, flexDirection: 'column', alignItems: 'center', bgcolor: 'primary.light', color: 'primary.contrastText', py: 3 }}
      >
        <CloudIcon titleAccess={SERVICE} fontSize="large" sx={{ mb: 4 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {menu.map((entry) => {
            const active = entry.label === 'Settings';
            return (
              <Tooltip key={entry.label} title={entry.label} placement="right">
                <IconButton
                  aria-label={entry.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => (active ? onHome() : onPrototype(entry.label))}
                  sx={{ color: 'inherit', bgcolor: active ? 'rgba(255, 255, 255, 0.18)' : 'transparent', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}
                >
                  {entry.icon}
                </IconButton>
              </Tooltip>
            );
          })}
        </Box>
        <Tooltip title={`${USER.name}, ${USER.email}`} placement="right">
          <Avatar sx={{ mt: 'auto', bgcolor: 'secondary.main' }}>TA</Avatar>
        </Tooltip>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', justifyContent: 'space-between', px: 2, py: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <Logo />
          <Avatar sx={{ bgcolor: 'secondary.main' }}>TA</Avatar>
        </Box>

        <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 }, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          {/* A way back sits outside the white paper, in line with the title. */}
          {back && <Box sx={{ mb: 3 }}>{back}</Box>}
          <Box sx={{ mb: 5 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {title}
            </Typography>
            <Typography>{subtitle}</Typography>
          </Box>
          <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
            <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={mainPaper}>{children}</Grid>
            <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>{aside}</Box>
            </Grid>
          </Grid>
        </Box>

        {/* Prototype notes always sit at the very bottom. */}
        <Box component="footer" sx={{ px: { xs: 2, md: 6 }, pb: 4, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          <Divider sx={{ mb: 2 }} />
          <LayoutGridSwitch />
          <Typography variant="caption" component="p" gutterBottom>
            Prototype with invented sample data. Nothing here is charged, cancelled or downloaded.
          </Typography>
          {notes && notes.length > 0 && (
            <>
              <Typography variant="caption" component="p" sx={{ fontWeight: 600 }}>
                Assumed for this prototype
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {notes.map((line) => (
                  <Typography key={line} component="li" variant="caption">
                    {line}
                  </Typography>
                ))}
              </Box>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
