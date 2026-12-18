import AddIcon from '@mui/icons-material/Add';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { STORE } from './data';

// Only "Delivery" is part of this prototype; the other lines are greyed out.
const MENU = [
  { label: 'Delivery', Icon: LocalShippingOutlinedIcon, active: true },
  { label: 'Orders', Icon: Inventory2OutlinedIcon },
  { label: 'Returns', Icon: KeyboardReturnIcon },
  { label: 'Help', Icon: HelpOutlineIcon },
];

function Sidebar({ canChange, onChange }: { canChange: boolean; onChange: () => void }) {
  return (
    <Box component="aside" sx={{ width: 204, flexShrink: 0, display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar sx={{ bgcolor: 'secondary.main' }}>S</Avatar>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Welcome
          <br />
          back, <Box component="strong" sx={{ color: 'text.primary' }}>Sophie!</Box>
        </Typography>
      </Box>

      <Card sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.25 }}>
        <Avatar sx={{ bgcolor: '#e3e8f7', color: 'text.secondary', fontSize: 14 }}>BE</Avatar>
        <Box>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>Store</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{STORE}</Typography>
        </Box>
      </Card>

      <Card component="nav" aria-label="Account">
        <List sx={{ p: 0.75 }}>
          {MENU.map(({ label, Icon, active }) => (
            <ListItemButton
              key={label}
              selected={!!active}
              disabled={!active}
              aria-current={active ? 'page' : undefined}
              sx={{ borderRadius: 1, '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' } }}
            >
              <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 500 } } }} />
            </ListItemButton>
          ))}
        </List>
      </Card>

      <Card sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', p: 2 }}>
        <Typography component="p" sx={{ fontSize: 22, lineHeight: 1.2 }}>You are<br />away</Typography>
        <Typography component="p" sx={{ fontSize: 28, mt: 1.5, textAlign: 'right' }}>9–13 <Box component="span" sx={{ fontSize: 14 }}>DEC</Box></Typography>
        <Typography variant="caption" component="p" sx={{ textAlign: 'right' }}>Back home Mon 14 Dec</Typography>
      </Card>

      <Button
        variant="outlined"
        disabled={!canChange}
        onClick={onChange}
        sx={{ flexDirection: 'column', gap: 1, py: 3, borderStyle: 'dashed', borderRadius: '20px', color: 'text.primary' }}
      >
        <Avatar sx={{ bgcolor: canChange ? 'primary.main' : 'action.disabled', width: 36, height: 36 }}><AddIcon /></Avatar>
        New delivery plan
      </Button>
    </Box>
  );
}

export default Sidebar;
