// Frame 1: what has to happen, in which order, and the two ways to plan it.
import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { FASTEST, INFO, KINDS, MORNINGS, resultsDue, timeOf, when, type Plan } from './data';
import { Heading, Line, Tile } from './parts';
import TwoColumns from './TwoColumns';

const NEEDS = {
  blood: 'Do this first',
  ultrasound: 'After the blood test',
  specialist: 'After the ultrasound, with both results',
};

const OPTIONS = [
  { title: 'As soon as possible', plan: FASTEST, done: 'Done by Sun 11 April', note: '2 of 3 are in the afternoon. A late blood result matters more.' },
  { title: 'Mornings only', plan: MORNINGS, done: 'Done by Thu 15 April', note: 'All in the morning. 4 days later, with more room for a late result.' },
];

type Props = {
  requested: boolean;
  onUse: (plan: Plan) => void;
  onChoose: () => void;
  onTimeline: () => void;
};

export default function OverviewPage({ requested, onUse, onChoose, onTimeline }: Props) {
  const [chosen, setChosen] = useState(0);
  const side = (
    <Box component="section" aria-labelledby="facts-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant="h6" component="h2" id="facts-title">
        Good to know
      </Typography>
      <Line label="Referred by" value="Dr. Tom Reyes" />
      <Line label="Today" value="Mon 5 Apr" />
      <Line label="You prefer" value="Mornings" />
      <Line label="Blood result" value="About 48 hours" />
      <Line label="Ultrasound result" value="Immediately" />
      <Typography variant="caption">Each provider has its own booking system and confirms separately.</Typography>
    </Box>
  );

  return (
    <TwoColumns side={side}>
      <Heading title="Your care plan">Three appointments, in a set order.</Heading>

      <Block title="Your referral" meta="From Dr. Tom Reyes">
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {KINDS.map((kind, i) => (
            <Box component="li" key={kind} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <Avatar aria-hidden sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>{i + 1}</Avatar>
              <Box>
                <Typography variant="subtitle1" component="h3">{INFO[kind].name}</Typography>
                <Typography variant="body2">{INFO[kind].provider}</Typography>
                <Typography variant="caption" component="p">{NEEDS[kind]}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Block>

      {requested ? (
        <Alert severity="info" sx={{ alignSelf: 'stretch' }}>
          Your requests have been sent. Follow and change them on the timeline.
          <Box sx={{ mt: 2 }}>
            <Button variant="contained" onClick={onTimeline}>
              Open timeline
            </Button>
          </Box>
        </Alert>
      ) : (
        <Block title="Pick a plan" meta="Nothing is booked yet">
          {OPTIONS.map((option, i) => (
            <Tile key={option.title} chosen={chosen === i} onClick={() => setChosen(i)}>
              <Typography variant="subtitle1" component="p">{option.title}</Typography>
              <Typography variant="h6" component="p" sx={{ color: 'primary.main', mb: 1 }}>{option.done}</Typography>
              {KINDS.map((kind) => (
                <Typography key={kind} variant="body2">
                  {INFO[kind].name === 'Specialist consultation' ? 'Specialist' : INFO[kind].name}: {timeOf(option.plan[kind])}
                </Typography>
              ))}
              <Typography variant="caption" component="p" sx={{ mt: 1 }}>
                {option.note} Blood result from about {when(resultsDue(option.plan.blood))}.
              </Typography>
            </Tile>
          ))}
          <Button variant="contained" size="large" fullWidth onClick={() => onUse(OPTIONS[chosen].plan)}>
            Use these times
          </Button>
          <Button color="secondary" variant="outlined" size="large" fullWidth onClick={onChoose}>
            Choose each time myself
          </Button>
        </Block>
      )}
    </TwoColumns>
  );
}
