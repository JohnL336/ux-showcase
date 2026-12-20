import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';
import { billLine, type BillDetails } from './billDetails';
import reveal from '../_v2/reveal';
import { OwesList, PaybackList } from './Breakdown';
import { money, spareCentsNote, type Split, type TipPayer } from './split';

type Props = { split: Split | null; details: BillDetails; payer: TipPayer; saved: boolean; onEdit: () => void; onSave: () => void };

// Frame 2: a last look at everything that will be saved, then one button.
function ReviewScreen({ split, details, payer, saved, onEdit, onSave }: Props) {
  const spare = spareCentsNote(split, payer);
  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={onEdit} sx={{ mb: 4, ml: -1 }}>
        Edit the split
      </Button>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 3 }}>
          {saved && <Alert id="saved" severity="success" sx={{ scrollMarginTop: 16 }}>Split saved: {billLine(details)}. Total recorded: {money(split?.total)}.</Alert>}
          <Box>
            <Typography variant="h5" component="h2" gutterBottom>
              {details.name}
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>{billLine({ ...details, name: '' }).replace(/^Unnamed bill, /, '')} · Paid by {details.paidBy}</Typography>
          </Box>
          <Box
            component="dl"
            sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 3, '& dt': { color: 'text.secondary', typography: 'body2' }, '& dd': { m: 0, typography: 'h6' } }}
          >
            <Box>
              <dt>Bill</dt>
              <dd>{money(split?.bill)}</dd>
            </Box>
            <Box>
              <dt>Tip</dt>
              <dd>{money(split?.tip)}</dd>
            </Box>
            <Box>
              <dt>Tip covered by</dt>
              <dd>{payer}</dd>
            </Box>
            <Box>
              <dt>Total</dt>
              <dd>{money(split?.total)}</dd>
            </Box>
          </Box>
          <Divider />
          <Typography variant="h6" component="h3">
            What everyone owes
          </Typography>
          <OwesList split={split} paidBy={details.paidBy} />
          {spare && <Alert severity="info">{spare}</Alert>}
          <Divider />
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <Button variant="contained" size="large" disabled={saved} onClick={() => { onSave(); reveal('saved'); }}>
              {saved ? 'Saved' : 'Save split'}
            </Button>
            <Button color="primary" variant="outlined" size="large" onClick={onEdit}>
              Edit
            </Button>
          </Box>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-label="Payments" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2">
              After saving
            </Typography>
            <Typography>Everyone except {details.paidBy} sends {details.paidBy} their share.</Typography>
            <PaybackList split={split} details={details} />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ReviewScreen;
