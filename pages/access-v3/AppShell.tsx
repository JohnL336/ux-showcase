import type { ReactNode } from 'react';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { gutter } from './layout';

const items = ['Members', 'Invite', 'Roles'];

type Props = {
  current: number;
  onSelect: (index: number) => void;
  onHome: () => void;
  children: ReactNode;
};

// A white top bar with the brand, the three menu items and who you are.
function AppShell({ current, onSelect, onHome, children }: Props) {
  return (
    <>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, py: 2, color: 'primary.dark', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <FolderSharedOutlinedIcon />
            <Typography variant="h6" component="span">
              Northlight Studio
            </Typography>
          </ButtonBase>
          {/* On a phone the menu takes a line of its own under the name. */}
          <Tabs value={current} onChange={(_, next: number) => onSelect(next)} aria-label="Main menu" sx={{ order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 'auto' }, alignSelf: 'flex-end', '& .MuiTab-root.Mui-selected': { color: 'primary.dark' }, '& .MuiTabs-list + .MuiTabs-indicator, & .MuiTabs-indicator.MuiTabs-indicator': { bgcolor: 'primary.dark' } }}>
            {items.map((label) => (
              <Tab key={label} label={label} sx={{ minHeight: { sm: 72 } }} />
            ))}
          </Tabs>
          <Avatar title="Signed in as Chris, project admin" sx={{ bgcolor: 'primary.main' }}>
            C
          </Avatar>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {children}
      </Box>
    </>
  );
}

export default AppShell;
