import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import type { ReactNode } from 'react';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ExtensionOutlinedIcon from '@mui/icons-material/ExtensionOutlined';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

const CURRENT = 'Meetings & recordings';

const menu = [
  { label: 'Dashboard', icon: <HomeOutlinedIcon /> },
  { label: CURRENT, icon: <VideocamOutlinedIcon /> },
  { label: 'Transcripts & notes', icon: <DescriptionOutlinedIcon /> },
  { label: 'AI summaries', icon: <AutoAwesomeOutlinedIcon /> },
  { label: 'Team collaboration', icon: <GroupsOutlinedIcon /> },
  { label: 'Integrations', icon: <ExtensionOutlinedIcon /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon /> },
];

type Props = { children: ReactNode; onHome: () => void; onPrototype: (what: string) => void };

// The frame around every page: a violet menu on the left, a search bar on top.
function AppShell({ children, onHome, onPrototype }: Props) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box
        component="nav"
        aria-label="Main menu"
        sx={{
          width: 248, flexShrink: 0,
          // Takes up no room in the layout (its own 248px + 24px margin are given back),
          // so the content is centred on the whole page.
          mr: { md: '-272px' },
          zIndex: 1,
          display: { xs: 'none', md: 'block' },
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          py: 2,
          px: 1.5,
          // The menu is not part of the layout grid: it has its own fixed width.
          my: 3,
          ml: 3,
          borderRadius: 2,
          // Stays in view while the page scrolls.
          position: 'sticky',
          top: 24,
          alignSelf: 'start',
          maxHeight: 'calc(100vh - 48px)',
          overflowY: 'auto',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3, px: 1.5 }}>
          <GraphicEqIcon />
          <Typography variant="h6" component="p">
            Recap AI
          </Typography>
        </Box>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {menu.map((entry) => (
            <ListItemButton
              key={entry.label}
              selected={entry.label === CURRENT}
              onClick={() => (entry.label === CURRENT ? onHome() : onPrototype(entry.label))}
              sx={{ borderRadius: 1, px: 1.5, py: 0.75, '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'rgba(255, 255, 255, 0.18)' }, '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{entry.icon}</ListItemIcon>
              <ListItemText primary={entry.label} slotProps={{ primary: { variant: 'body2', sx: { fontWeight: entry.label === CURRENT ? 700 : 500 } } }} />
            </ListItemButton>
          ))}
        </List>
      </Box>

      {/* From 1200px the same space is kept on both sides, so the content is centred and clear of the menu.
          On narrower screens there is no room for that, so only the left side makes way. */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', pl: { md: '272px', lg: '248px' }, pr: { lg: '248px' } }}>
        <Box component="header" sx={{ display: 'flex', alignItems: 'center', gap: 2, px: { xs: 2, md: 6 }, py: 3, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          <TextField
            placeholder="Search meetings"
            onClick={() => onPrototype('Searching all meetings')}
            sx={{ flex: 1, minWidth: 0, maxWidth: 480, bgcolor: 'background.paper' }}
            slotProps={{
              htmlInput: { readOnly: true, 'aria-label': 'Search meetings (prototype only)' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box sx={{ flex: { xs: 0, sm: 1 } }} />
          <ButtonBase
            aria-label="Signed in as Morgan Lee. Account menu (prototype only)"
            onClick={() => onPrototype('The account menu')}
            sx={{ gap: 1.5, flexShrink: 0, textAlign: 'left', fontFamily: 'inherit', borderRadius: 1 }}
          >
            <Avatar sx={{ bgcolor: 'secondary.main' }}>ML</Avatar>
            <Typography variant="subtitle1" component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
              Morgan Lee
            </Typography>
          </ButtonBase>
        </Box>

        <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 6 }, pb: 6, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          {children}
        </Box>

        <Box component="footer" sx={{ px: { xs: 2, md: 6 }, py: 3, maxWidth: 1200, width: '100%', mx: 'auto' }}>
          <LayoutGridSwitch />
          <Typography variant="caption" component="p">
            Prototype with invented sample data. Nothing here is sent, shared or saved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
