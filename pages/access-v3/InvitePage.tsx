import { Fragment } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { ENDS, GROUPS, HANDOVER, PERMISSIONS, PROJECT, can } from './data';
import type { Permission, PermId, Role } from './data';
import { emailProblem } from './form';
import type { Form } from './form';
import TwoColumns from './TwoColumns';

type Props = {
  form: Form;
  taken: string[]; // email addresses already on the project
  onForm: (form: Form) => void;
  onReview: () => void;
};

// Where the answer for this permission comes from.
function source(p: Permission, form: Form) {
  if (p.neverExternal) return { text: 'Locked off for external people', locked: true };
  if (!p.roles.includes(form.role)) return { text: `Not part of the ${form.role} role`, locked: true };
  if (form.removed.includes(p.id)) return { text: `Switched off for ${form.name.trim() || 'this person'} only`, locked: false };
  return { text: `Inherited from the ${form.role} role`, locked: false };
}

// Who and how long, then permissions, then what happens after. One button, at the end.
function InvitePage({ form, taken, onForm, onReview }: Props) {
  const set = (part: Partial<Form>) => onForm({ ...form, ...part });
  const who = form.name.trim() || 'This person';
  const end = ENDS.find((e) => e.id === form.ends)!;
  const problem = emailProblem(form.email, taken);
  const ready = form.name.trim() !== '' && !problem;
  const person = { role: form.role, external: true, removed: form.removed };
  const seesMoney = PERMISSIONS.some((p) => p.id === 'seeMoney' && can(person, p));

  const toggle = (id: PermId) => set({ removed: form.removed.includes(id) ? form.removed.filter((x) => x !== id) : [...form.removed, id] });

  const side = (
    <Box component="section" aria-label="In short" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h6" component="h2">
        In short
      </Typography>
      {[true, false].map((allowed) => (
        <Fragment key={String(allowed)}>
          <Box>
            <Typography variant="subtitle1" component="h3" gutterBottom>
              {who} {allowed ? 'can' : 'cannot'}
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {PERMISSIONS.filter((p) => can(person, p) === allowed).map((p) => (
                <Box component="li" key={p.id} sx={{ display: 'flex', gap: 1 }}>
                  {allowed ? <CheckIcon aria-hidden fontSize="small" color="success" /> : <CloseIcon aria-hidden fontSize="small" color="error" />}
                  <Typography variant="body2">{p.label}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
          <Divider />
        </Fragment>
      ))}
      <Box>
        <Typography variant="subtitle1" component="h3">
          Access ends automatically
        </Typography>
        <Typography variant="body2">{end.when}</Typography>
      </Box>
    </Box>
  );

  return (
    <TwoColumns side={side}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Invite contractor
        </Typography>
        <Typography>Access to {PROJECT} only. Nothing is sent until you confirm on the next page.</Typography>
      </Box>

      <Box component="section" aria-labelledby="who-title">
        <Typography variant="h6" component="h2" id="who-title" gutterBottom>
          Who and how long
        </Typography>
        <Grid container columns={12} spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TopField label="Name" value={form.name} onChange={(e) => set({ name: e.target.value })} error={!form.name.trim()} helperText={form.name.trim() ? ' ' : 'Enter a name.'} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TopField label="Email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} error={!!problem} helperText={problem || 'Outside the agency, so marked External.'} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TopField select label="Role (starting point)" value={form.role} onChange={(e) => set({ role: e.target.value as Role })} helperText="Admin is not available to external people.">
              <MenuItem value="Editor">Editor</MenuItem>
              <MenuItem value="Viewer">Viewer</MenuItem>
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TopField select label="Access lasts" value={form.ends} onChange={(e) => set({ ends: e.target.value })} helperText={`Ends ${end.when}`}>
              {ENDS.map((e) => (
                <MenuItem key={e.id} value={e.id}>
                  {e.label}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
        </Grid>
      </Box>

      <Divider />

      <Box component="section" aria-labelledby="permissions-title">
        <Typography variant="h6" component="h2" id="permissions-title" gutterBottom>
          Permissions
        </Typography>
        <Typography sx={{ mb: 2 }}>Untick to narrow access below the role. Locked boxes cannot be changed.</Typography>
        {form.role === 'Viewer' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            A Viewer cannot edit tasks. Choose Editor if {who} needs to.
          </Alert>
        )}
        {seesMoney && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {who} will see budgets, day rates and client invoices.
          </Alert>
        )}
        {GROUPS.map((group) => (
          <Box key={group} role="group" aria-label={group} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" component="h3">
              {group}
            </Typography>
            {PERMISSIONS.filter((p) => p.group === group).map((p) => {
              const from = source(p, form);
              return (
                <FormControlLabel
                  key={p.id}
                  control={<Checkbox checked={can(person, p)} disabled={from.locked} onChange={() => toggle(p.id)} />}
                  sx={{ display: 'flex', alignItems: 'flex-start', m: 0, py: 1, borderBottom: 1, borderColor: 'divider', '& .MuiCheckbox-root': { ml: -1.25 }, '& .MuiFormControlLabel-label': { flex: 1, minWidth: 0, pl: 0.5, pt: 0.75 } }}
                  label={
                    <Box component="span" sx={{ display: 'block' }}>
                      <Typography component="span" sx={{ display: 'block' }}>
                        {p.label}
                      </Typography>
                      <Typography component="span" variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {p.neverExternal && <LockOutlinedIcon sx={{ fontSize: 'inherit' }} />}
                        {from.text}
                      </Typography>
                    </Box>
                  }
                />
              );
            })}
          </Box>
        ))}
      </Box>

      <Box component="section" aria-labelledby="after-title">
        <Typography variant="h6" component="h2" id="after-title" sx={{ mb: 2 }}>
          After access ends
        </Typography>
        <TopField select label="Open tasks go to" value={form.handover} onChange={(e) => set({ handover: e.target.value })} helperText={`${who}’s finished work, files and comments stay in the project.`}>
          {HANDOVER.map((h) => (
            <MenuItem key={h} value={h}>
              {h}
            </MenuItem>
          ))}
        </TopField>
      </Box>

      <Button variant="contained" size="large" fullWidth disabled={!ready} onClick={onReview}>
        Review access
      </Button>
    </TwoColumns>
  );
}

export default InvitePage;
