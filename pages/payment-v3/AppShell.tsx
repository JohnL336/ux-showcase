import type { ReactNode } from 'react';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';

import { gutter } from './layout';

const steps = ['Billing', 'Pay', 'Done'];

type Props = {
  // Left out for people who cannot pay: they get no payment steps.
  step?: number;
  reachable: boolean[];
  onStep: (index: number) => void;
  onHome: () => void;
  person: { name: string; first: string; title: string };
  children: ReactNode;
};

// A white top bar with the brand, the three clickable steps and who you are.
function AppShell({ step, reachable, onStep, onHome, person, children }: Props) {
  return (
    <>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3, rowGap: 1.5, py: 1.5 }}>
          <ButtonBase onClick={onHome} sx={{ gap: 1, color: 'secondary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <DashboardCustomizeIcon />
            <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
              draftboard
            </Typography>
          </ButtonBase>
          {step !== undefined && (
            <Stepper activeStep={step === 2 ? 3 : step} aria-label="Payment steps" sx={(theme) => ({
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
                  <StepButton disabled={!reachable[i]} onClick={() => onStep(i)} aria-current={i === step ? 'step' : undefined}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          )}
          <Avatar title={`Signed in as ${person.name}, ${person.title}`} sx={{ bgcolor: 'secondary.main' }}>
            {person.name.split(' ').map((part) => part[0]).join('')}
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
