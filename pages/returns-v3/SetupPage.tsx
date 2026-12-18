import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import { itemLabel, itemPhoto, items, order, reasons, refund, type ItemId } from './returnData';
import TopField from '../_v2/TopField';
import { mainPaper } from '../_v2/withV2Rules';

const OTHER = 'Other';

type Props = { onBack: () => void; onCreate: (reason: string) => void };

// Frame 2: choose, say why, and check, all on one page. The dark column shows the refund as you choose.
function SetupPage({ onBack, onCreate }: Props) {
  const [ticked, setTicked] = useState<Record<ItemId, boolean>>({ jacket: true, sneakers: false });
  const [reason, setReason] = useState(reasons[0]);
  // Free text for the last choice, Other.
  const [otherText, setOtherText] = useState('');
  const isOther = reason === OTHER;
  const reasonText = isOther ? (otherText.trim() ? `Other: ${otherText.trim()}` : 'Other (not described yet)') : reason;
  const reasonMissing = isOther && otherText.trim() === '';

  const returning = items.filter((item) => ticked[item.id]);
  const keeping = items.filter((item) => !ticked[item.id]);
  const onlyJacket = ticked.jacket && !ticked.sneakers;

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Typography variant="h4" component="h1">
          Return items from order #1042
        </Typography>

        <Box component="section" aria-labelledby="what-heading">
          <Typography variant="h6" component="h2" id="what-heading" gutterBottom>
            1. What are you returning?
          </Typography>
          {/* Each item is one big tappable card. The whole card is the checkbox label. */}
          <FormGroup aria-labelledby="what-heading" sx={{ gap: 2 }}>
            {items.map((item) => {
              const on = ticked[item.id];
              return (
                <FormControlLabel
                  key={item.id}
                  sx={{
                    m: 0,
                    p: 1.5,
                    gap: 1,
                    border: 2,
                    borderRadius: 1,
                    borderColor: on ? 'secondary.main' : 'divider',
                    bgcolor: on ? 'action.hover' : 'transparent',
                    '& .MuiFormControlLabel-label': { flex: 1, minWidth: 0 },
                  }}
                  control={<Checkbox checked={on} onChange={(event) => setTicked({ ...ticked, [item.id]: event.target.checked })} />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar variant="rounded" src={itemPhoto(item.id)} alt="" sx={{ width: { xs: 52, sm: 72 }, height: { xs: 52, sm: 72 } }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle1" component="span" sx={{ display: 'block' }}>
                          {item.name}
                        </Typography>
                        <Typography component="span" sx={{ color: 'text.secondary' }}>
                          {item.color} · Size {item.size}
                        </Typography>
                      </Box>
                      <Typography component="span" sx={{ fontWeight: 700 }}>
                        {item.price}
                      </Typography>
                    </Box>
                  }
                />
              );
            })}
          </FormGroup>
        </Box>

        <Box component="section" role="radiogroup" aria-labelledby="why-heading">
          <Typography variant="h6" component="h2" id="why-heading" gutterBottom>
            2. Why are you returning the jacket?
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {[...reasons, OTHER].map((option) => {
              const selected = option === reason;
              return (
                <Chip
                  key={option}
                  role="radio"
                  aria-checked={selected}
                  label={option}
                  clickable
                  color="primary"
                  icon={selected ? <CheckIcon /> : undefined}
                  onClick={() => setReason(option)}
                  // The chosen reason is solid ink with a check; the others keep the soft tint.
                  sx={{ height: 40, px: 0.5, ...(selected && { bgcolor: 'secondary.main', color: 'secondary.contrastText', '&.MuiChip-clickable:hover': { bgcolor: 'secondary.dark' } }) }}
                />
              );
            })}
          </Box>
          {isOther && (
            <Box sx={{ mt: 2 }}>
              <TopField
                label="Describe your reason"
                value={otherText}
                onChange={(event) => setOtherText(event.target.value)}
                multiline
                minRows={3}
                error={reasonMissing}
                helperText={reasonMissing ? 'Write a few words so we know what went wrong.' : undefined}
              />
            </Box>
          )}
        </Box>

        <Box component="section" aria-labelledby="check-heading">
          <Typography variant="h6" component="h2" id="check-heading" gutterBottom>
            3. Check your return
          </Typography>
          <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 3 }}>
            <Box>
              <Typography variant="body2" component="dt" sx={{ color: 'text.secondary' }}>
                Returning
              </Typography>
              <Typography variant="subtitle1" component="dd" sx={{ m: 0 }}>
                {returning.map(itemLabel).join('; ') || 'Nothing'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" component="dt" sx={{ color: 'text.secondary' }}>
                Keeping
              </Typography>
              <Typography variant="subtitle1" component="dd" sx={{ m: 0 }}>
                {keeping.map(itemLabel).join('; ') || 'Nothing'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" component="dt" sx={{ color: 'text.secondary' }}>
                Return cost
              </Typography>
              <Typography variant="subtitle1" component="dd" sx={{ m: 0 }}>
                Free
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Runs edge to edge of the white paper: the negative margin cancels the paper's padding (mainPaper). */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        {!onlyJacket && <Alert severity="warning">This prototype covers returning the jacket only. Select the jacket and leave the sneakers unticked.</Alert>}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          {onlyJacket && (
            <Button variant="contained" size="large" sx={{ width: { xs: '100%', sm: 'auto' } }} disabled={reasonMissing} onClick={() => onCreate(reasonText)}>
              Create return
            </Button>
          )}
          <Button color="secondary" variant="outlined" size="large" sx={{ width: { xs: '100%', sm: 'auto' } }} startIcon={<ArrowBackIcon />} onClick={onBack}>
            Back to order
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="refund-heading" aria-live="polite" sx={{ ...summaryPaper, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="refund-heading" gutterBottom>
            Your refund
          </Typography>
          <Typography variant="h4" component="p" sx={{ color: 'primary.main', mb: 2 }}>
            {onlyJacket ? refund.amount : '—'}
          </Typography>
          <DetailRows
            rows={[
              { label: 'Reason', value: reasonText },
              ...(onlyJacket ? [{ label: 'Drop off by', value: order.returnBy }] : []),
              ...(onlyJacket
                ? [
                    { label: 'Refund to', value: refund.to, minor: true },
                    { label: 'When', value: refund.when, minor: true },
                  ]
                : []),
              { label: 'Method', value: 'Drop-off with a QR code', minor: true },
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default SetupPage;
