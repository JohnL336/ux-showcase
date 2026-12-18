import type { ReactNode } from 'react';
import WorkspacesIcon from '@mui/icons-material/Workspaces';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { ACCENT } from './coworkingTheme';

const CURRENT = 'Find space';
const menu = [CURRENT, 'Bookings', 'People', 'Usage', 'Settings'];
const steps = ['Compare', 'Set up', 'Confirmed'];

type Props = { step: number; title: string; children: ReactNode; onHome: () => void; onPrototype: (what: string) => void };

// Short text beside the big title, one for each step.
const intros = [
  'Compare the three spaces for Wednesday: price, noise, screen and the hours each one is free.',
  'Pick one space or a combination. Check your day and the total price before you confirm.',
  'Your space is reserved. Here is where to be, and when.',
];

// The frame around every page: top menu, big title and progress.
function AppShell({ step, title, children, onHome, onPrototype }: Props) {
  const gutter = { maxWidth: 1240, mx: 'auto', px: { xs: 2, md: 4 } };

  return (
    <Box sx={{ minHeight: '100vh', overflowX: 'clip' }}>
      <Box component="header" sx={gutter}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 72, borderBottom: 1, borderColor: 'divider' }}>
          <ButtonBase onClick={onHome} sx={{ gap: 0.75, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <WorkspacesIcon sx={{ color: ACCENT }} />
            <Typography variant="h3" component="span">
              deskwell
            </Typography>
          </ButtonBase>
          <Tabs
            component="nav"
            aria-label="Main menu"
            value={CURRENT}
            sx={{ display: { xs: 'none', md: 'flex' }, alignSelf: 'stretch', '& .MuiTabs-list': { height: '100%' }, '& .MuiTabs-indicator': { bgcolor: ACCENT } }}
          >
            {menu.map((label) => (
              <Tab key={label} value={label} label={label} onClick={() => (label === CURRENT ? onHome() : onPrototype(label))} sx={{ textTransform: 'none', px: 3 }} />
            ))}
          </Tabs>
          <Avatar title="Signed in as Alex" sx={{ width: 34, height: 34, fontSize: 13, bgcolor: 'secondary.main' }}>
            AL
          </Avatar>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, pt: { xs: 3, md: 5 }, pb: 8 }}>
        <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 380px' }, gap: { xs: 2, md: 6 }, alignItems: 'center', mb: { xs: 3, md: 4 } }}>
          {/* The very pale word behind the title is decoration only. */}
          <Typography
            aria-hidden
            sx={{ position: 'absolute', display: { xs: 'none', md: 'block' }, top: -48, left: -12, fontSize: 128,fontWeight: 700, lineHeight: 1, color: 'rgba(31,31,34,0.04)', pointerEvents: 'none', userSelect: 'none', whiteSpace: 'nowrap' }}
          >
            DESKWELL
          </Typography>
          <Typography variant="h1" sx={{ position: 'relative' }}>
            {title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box aria-hidden sx={{ width: 24, height: 2, mt: 1.25, flexShrink: 0, bgcolor: ACCENT }} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {intros[step]}
            </Typography>
          </Box>
        </Box>

        <Stepper
          activeStep={step === 2 ? 3 : step}
          sx={{ maxWidth: 440, mb: 3, '& .MuiStep-root': { px: { xs: 0.5, sm: 1 } }, '& .MuiStepLabel-label': { whiteSpace: 'nowrap', fontSize: { xs: 12, sm: 14 } }, '& .MuiStepLabel-iconContainer': { pr: { xs: 0.5, sm: 1 } }, '& .MuiStepIcon-root.Mui-active, & .MuiStepIcon-root.Mui-completed': { color: 'primary.main' } }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {children}
      </Box>
    </Box>
  );
}

export default AppShell;
