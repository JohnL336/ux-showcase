import type { ReactNode } from 'react';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { AIRLINE, PASSENGER } from './data';
import { gutter } from './layout';

const steps = ['Booking', 'Compare', 'Confirm'];

type Props = {
  activeStep: number;
  current: number;
  reachable: boolean[];
  onStep: (index: number) => void;
  onHome: () => void;
  children: ReactNode;
};

// A white top bar with the brand, the three clickable steps and who you are.
function AppShell({ activeStep, current, reachable, onStep, onHome, children }: Props) {
  return (
    <>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3, rowGap: 1.5, py: 1.5 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, color: 'primary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <FlightTakeoffIcon />
            <Typography variant="h6" component="span">
              {AIRLINE}
            </Typography>
          </ButtonBase>
          <Stepper activeStep={activeStep} aria-label="Flight change steps" sx={(theme) => ({
            flex: { xs: '1 1 100%', sm: 1 },
            order: { xs: 3, sm: 0 },
            maxWidth: { sm: 460 },
            pb: { xs: 0.5, sm: 0 },
            // On a phone the labels sit under their circles, lined up on the left.
            [theme.breakpoints.down('sm')]: {
              alignItems: 'flex-start',
              '& .MuiStepLabel-root': { flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 },
              '& .MuiStepLabel-iconContainer': { pr: 0 },
              '& .MuiStepLabel-labelContainer': { textAlign: 'left' },
              '& .MuiStepConnector-root': { alignSelf: 'flex-start', mt: '12px' },
            },
          })}>
            {steps.map((label, i) => (
              <Step key={label} disabled={!reachable[i]}>
                <StepButton disabled={!reachable[i]} onClick={() => onStep(i)} aria-current={i === current ? 'step' : undefined}>
                  {label}
                </StepButton>
              </Step>
            ))}
          </Stepper>
          <Avatar title={`Signed in as ${PASSENGER}`} sx={{ bgcolor: 'primary.main' }}>
            {PASSENGER[0]}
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
