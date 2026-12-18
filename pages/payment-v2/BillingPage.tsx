import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { DEADLINE, DEADLINE_SHORT, MOMENTS, NEXT_BILLING, OWNER_BACK, PEOPLE, PRICE, SEATS, TEST_CARDS, type Moment, type Role } from './data';
import { Line } from './parts';
import { sidePanel } from './sidePanel';
import { mainPaper } from '../_v2/withV2Rules';

export type Payment = { by: Role; at: Moment };

// What each role may do. "yes" shows a tick, "no" a dash.
const RIGHTS: { what: string; admin: boolean; finance: boolean; owner: boolean; employee: boolean }[] = [
  { what: 'Edit and export projects*', admin: true, finance: true, owner: true, employee: true },
  { what: 'See billing and invoices', admin: true, finance: true, owner: true, employee: false },
  { what: 'Update card and pay', admin: true, finance: true, owner: true, employee: false },
  { what: 'Change plan or seats', admin: false, finance: false, owner: true, employee: false },
];

const COLUMNS: { role: Role; label: string }[] = [
  { role: 'admin', label: 'Admin' },
  { role: 'finance', label: 'Finance' },
  { role: 'owner', label: 'Owner' },
  { role: 'employee', label: 'Employee' },
];

// An accordion that sits flat on the white paper: no box of its own.
const flat = { disableGutters: true, elevation: 0, square: true, sx: { '&::before': { display: 'none' } } } as const;

// A horizontal stepper with each circle and its text lined up on the left, not centred.
const leftSteps = {
  mt: 6,
  '& .MuiStep-root': { pl: 0, pr: 1 },
  '& .MuiStepLabel-root': { alignItems: 'flex-start' },
  '& .MuiStepLabel-labelContainer, & .MuiStepLabel-label.MuiStepLabel-alternativeLabel, & .MuiStepLabel-root .MuiTypography-root': { textAlign: 'left' },
  '& .MuiStepLabel-label.MuiStepLabel-alternativeLabel': { textAlign: 'left', fontWeight: 700 },
  // The line runs from just after one circle to just before the next.
  '& .MuiStepConnector-root': { left: 'calc(-100% + 32px)', right: 'calc(100% + 8px)' },
};

// Separate boxes that look like one block: no gaps, and only the outer corners are rounded.
const joined = { bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden', '& > .MuiBox-root': { borderRadius: 0 } };

// The white box around an accordion needs less space above and below than the others.
const accordionBox = { ...mainPaper, alignSelf: 'stretch', py: { xs: 1, md: 2 } };

const INVOICES = [
  { date: '4 December 2026', failed: true },
  { date: '4 November 2026', failed: false },
  { date: '4 October 2026', failed: false },
];

// Frame 1 (and the same page after paying): the problem and the one thing to do, then what follows, then the facts.
function BillingPage({ role, moment, payment, onPay }: { role: Role; moment: Moment; payment: Payment | null; onPay: () => void }) {
  const [planOpen, setPlanOpen] = useState(false);
  const suspended = !payment && moment === 'after';
  const isOwner = role === 'owner';

  const steps = payment
    ? [
        { label: 'Payment received', when: 'Done' },
        { label: 'Editing and export on', when: 'Now' },
        { label: 'Next charge', when: '4 Jan' },
      ]
    : [
        { label: 'Payment failed', when: '4 Dec' },
        { label: 'Grace period: all works', when: suspended ? 'Ended' : 'Now' },
        { label: 'No editing or export', when: '11 Dec, 09:00' },
      ];
  const active = payment ? 1 : suspended ? 2 : 1;

  return (
    <>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
          <Stack divider={<Divider />} sx={joined}>
            <Box sx={{ ...mainPaper, alignSelf: 'stretch', gap: 5 }}>
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                Plans and billing
              </Typography>
              <Chip color={payment ? 'success' : 'error'} label={payment ? 'Paid' : suspended ? 'Suspended: payment overdue' : 'Payment failed: card expired'} />
            </Box>

            {isOwner && (
              <Alert severity="info">
                In this scenario you are on vacation until {OWNER_BACK}. Your administrator and finance manager can pay without you.
              </Alert>
            )}

            {/* The payment problem and the one thing to do about it. */}
            <Box component="section" aria-labelledby="due-title" role={payment ? 'status' : 'alert'}>
              <Typography variant="h6" id="due-title">Amount due now</Typography>
              <Typography variant="h2" component="p" sx={{ fontWeight: 700 }} gutterBottom>
                {payment ? '$0.00' : PRICE}
              </Typography>
              <Typography variant="h6" component="p" gutterBottom>
                {payment ? 'Paid. Your account is fully active.' : suspended ? 'Editing and exporting are suspended for everyone.' : `Pay by ${DEADLINE}.`}
              </Typography>
              <Typography variant="body2" sx={{ mb: 3, maxWidth: 400, color: 'text.secondary' }}>
                {payment
                  ? `${PEOPLE[payment.by].name} paid ${PRICE} on ${MOMENTS[payment.at].paidAt}.`
                  : suspended
                    ? `The payment was not resolved by ${DEADLINE}. Projects can still be opened, read-only. Paying now restores access straight away.`
                    : `Everything still works for all ${SEATS} people until then. After that, editing and exporting stop and projects become read-only.`}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <Button variant={payment ? 'outlined' : 'contained'} color={payment ? 'secondary' : 'primary'} size="large" startIcon={<CreditCardIcon />} onClick={onPay}>
                  {payment ? 'Manage payment method' : 'Update payment method'}
                </Button>
                {isOwner && (
                  <Button color="secondary" variant="outlined" size="large" onClick={() => setPlanOpen(true)}>
                    Change plan
                  </Button>
                )}
              </Box>
            </Box>
            </Box>

            <Box component="section" aria-labelledby="next-title" sx={{ ...mainPaper, alignSelf: 'stretch', gap: 0 }}>
              <Typography variant="h5" component="h2" id="next-title">
                {payment ? 'Recovered' : 'If nobody pays'}
              </Typography>
              <Stepper alternativeLabel activeStep={active} sx={leftSteps}>
                {steps.map((s) => (
                  <Step key={s.label}>
                    <StepLabel optional={<Typography variant="body1">{s.when}</Typography>}>{s.label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
              <Typography variant="body2" component="p" sx={{ mt: 4, color: 'text.secondary' }}>
                {payment ? 'The warnings are gone.' : 'The card is not retried automatically. No project is deleted.'}
              </Typography>
            </Box>

            <Box sx={accordionBox}>
            <Accordion {...flat} slotProps={{ heading: { component: 'h2' } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0 }}>
                <Typography variant="h5" component="span">
                  Invoices
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0 }}>
              <TableContainer tabIndex={0} role="region" aria-label="Invoices table">
                <Table sx={{ minWidth: 420 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {INVOICES.map((inv) => (
                      <TableRow key={inv.date}>
                        <TableCell component="th" scope="row">{inv.date}</TableCell>
                        <TableCell>
                          <Chip size="small" color={inv.failed && !payment ? 'error' : 'success'} label={inv.failed && !payment ? 'Payment failed' : 'Paid'} />
                        </TableCell>
                        <TableCell align="right">{PRICE}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              </AccordionDetails>
            </Accordion>
            </Box>

            <Box sx={accordionBox}>
            <Accordion {...flat} slotProps={{ heading: { component: 'h2' } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0 }}>
                <Typography variant="h5" component="span">
                  Who can do what
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0 }}>
              <Typography variant="h6" sx={{ mb: 4 }}>{isOwner ? 'You can pay and change the plan.' : 'You can pay. Only the owner can change the plan.'}</Typography>
              <TableContainer tabIndex={0} role="region" aria-label="Who can do what table">
                <Table sx={{ minWidth: 520 }}>
                  <TableHead sx={{ '& .MuiTableCell-root': { fontWeight: 700 } }}>
                    <TableRow>
                      <TableCell>Action</TableCell>
                      {COLUMNS.map((c) => (
                        <TableCell key={c.role} align="center" sx={{ bgcolor: c.role === role ? 'primary.light' : undefined }}>
                          {c.label}
                          {c.role === role && ' (you)'}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {RIGHTS.map((r) => (
                      <TableRow key={r.what}>
                        <TableCell component="th" scope="row">{r.what}</TableCell>
                        {COLUMNS.map((c) => (
                          <TableCell key={c.role} align="center" sx={{ bgcolor: c.role === role ? 'primary.light' : undefined }}>
                            {r[c.role] ? <CheckIcon fontSize="small" color="secondary" titleAccess="Yes" /> : <span aria-label="No">—</span>}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="body2" component="p" sx={{ mt: 2, color: 'text.secondary' }}>
                * Unless a payment is still unresolved after the deadline. The finance manager has billing permission: payment, not ownership.
              </Typography>
              </AccordionDetails>
            </Accordion>
            </Box>
          </Stack>
        </Grid>

        {/* The narrow column only reports. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box sx={{ ...sidePanel, display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Box component="section" aria-labelledby="plan-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="h6" component="h2" id="plan-title" sx={{ fontWeight: 700 }}>
                Team plan
              </Typography>
              <Line label="Monthly price, tax included" value={PRICE} />
              <Line label="Seats in use" value={`${SEATS} of ${SEATS}`} />
              <Line label="Next billing" value={NEXT_BILLING} />
            </Box>

            <Divider />

            <Box component="section" aria-labelledby="left-title">
              <Typography variant="h6" component="h2" id="left-title" gutterBottom sx={{ fontWeight: 700 }}>
                Time left
              </Typography>
              <Typography variant="body1">
                {payment ? 'Nothing to resolve' : suspended ? 'None' : '3 days 23 hours'}
              </Typography>
              <Typography variant="body1" sx={{ color: suspended ? 'text.secondary' : undefined }}>{payment ? 'No deadline' : suspended ? `Suspended since ${DEADLINE_SHORT}` : `Resolve by ${DEADLINE_SHORT}`}</Typography>
              {!payment && !suspended && <Typography variant="body2">Of a 7-day grace period</Typography>}
            </Box>

            <Divider />

            <Box component="section" aria-labelledby="card-title">
              <Typography variant="h6" component="h2" id="card-title" gutterBottom sx={{ fontWeight: 700 }}>
                {payment ? 'Card on file' : 'Expired card (11/26)'}
              </Typography>
              <Typography variant="body1">
                •••• {payment ? TEST_CARDS.works.ending : '9999'}
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Dialog open={planOpen} onClose={() => setPlanOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Change plan</DialogTitle>
        <DialogContent>
          <DialogContentText variant="h6">Only you, as account owner, can open this. Choosing another plan is outside this exercise, so nothing changes here.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button size="large" onClick={() => setPlanOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default BillingPage;
