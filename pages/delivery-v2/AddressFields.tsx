import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TopField from '../_v2/TopField';
import { CITIES } from './data';
import type { Address, City } from './data';

// A small flag drawn from its three stripes, so no pictures have to be downloaded.
function Flag({ city }: { city: City }) {
  const [a, b, c] = city.stripes;
  return (
    <Box
      component="span"
      role="img"
      aria-label={city.country}
      sx={{
        width: 24,
        height: 16,
        flexShrink: 0,
        borderRadius: 0.25,
        border: 1,
        borderColor: 'divider',
        background: `linear-gradient(to ${city.upright ? 'right' : 'bottom'}, ${a} 33.3%, ${b} 33.3% 66.6%, ${c} 66.6%)`,
      }}
    />
  );
}

type Props = {
  address: Address;
  tried: boolean; // Sophie has pressed Confirm, so show what is missing.
  onChange: (address: Address) => void;
};

// The new delivery address: street, then city (type to search), then one of that city's postcodes.
function AddressFields({ address, tried, onChange }: Props) {
  const city = CITIES.find((c) => c.name === address.city) ?? null;
  const missing = (field: keyof Address) => tried && !address[field].trim();

  return (
    // The same space between rows and between columns. An error message only takes room when there is one.
    <Grid container columns={12} spacing={2}>
      <Grid size={12}>
        <TopField
          size="small"
          label="Street and number"
          value={address.street}
          required
          error={missing('street')}
          helperText={missing('street') ? 'Please fill this in' : undefined}
          onChange={(e) => onChange({ ...address, street: e.target.value })}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Autocomplete
          size="small"
          options={CITIES}
          value={city}
          autoHighlight
          getOptionLabel={(c) => c.name}
          // A postcode belongs to one city, so a new city clears it.
          onChange={(_, next) => onChange({ ...address, city: next?.name ?? '', postcode: '' })}
          renderOption={({ key, ...props }, c) => (
            <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
              <Flag city={c} />
              {c.name}, {c.country}
            </Box>
          )}
          renderInput={(params) => (
            <TopField
              {...params}
              label="City"
              placeholder="Start typing"
              required
              error={missing('city')}
              helperText={missing('city') ? 'Please choose a city' : undefined}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps.input,
                  startAdornment: city && (
                    <Box sx={{ display: 'flex', pl: 0.5, mr: 0.5 }}>
                      <Flag city={city} />
                    </Box>
                  ),
                },
              }}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <TopField
          select
          size="small"
          label="Postcode"
          value={address.postcode}
          required
          disabled={!city}
          error={missing('postcode') && !!city}
          helperText={missing('postcode') && city ? 'Please choose a postcode' : undefined}
          // The hint sits inside the empty field.
          slotProps={{
            select: {
              displayEmpty: true,
              renderValue: (value) => (value as string) || <Box component="span" sx={{ color: 'text.secondary' }}>{city ? 'Choose' : 'Choose a city first'}</Box>,
            },
          }}
          onChange={(e) => onChange({ ...address, postcode: e.target.value })}
        >
          {(city?.postcodes ?? []).map((code) => (
            <MenuItem key={code} value={code}>
              {code}
            </MenuItem>
          ))}
        </TopField>
      </Grid>
    </Grid>
  );
}

export default AddressFields;
