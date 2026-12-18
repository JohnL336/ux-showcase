import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import LocalLibraryOutlined from '@mui/icons-material/LocalLibraryOutlined';
import { readyBooks, week } from './books';

// The week of pickup deadlines and the two libraries.
function SidePanel() {
  return (
    <>
      <Box component="section" id="week" aria-labelledby="week-title">
        <Typography id="week-title" variant="h2" sx={{ mb: 2 }}>
          Pickup week
        </Typography>
        <Box component="ol" sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', m: 0, p: 0, listStyle: 'none' }}>
          {week.map(({ name, day }, index) => {
            const due = readyBooks.find((book) => book.deadlineDay === day);
            const color = due ? 'library.accentText' : 'text.primary';
            return (
              <Paper
                key={day}
                component="li"
                elevation={0}
                aria-label={`${name} ${day}${index === 0 ? ', today' : ''}${due ? `, collect ${due.title}` : ''}`}
                sx={{
                  py: 1.5,
                  textAlign: 'center',
                  borderRadius: 8,
                  bgcolor: index === 0 ? 'library.shell' : 'transparent',
                }}
              >
                <Typography variant="caption" component="div" sx={{ color }}>
                  {name}
                </Typography>
                <Typography variant="subtitle1" sx={{ color }}>
                  {day}
                </Typography>
                <Box
                  sx={{ width: 6, height: 6, mx: 'auto', borderRadius: '50%', bgcolor: due ? 'secondary.main' : 'transparent' }}
                />
              </Paper>
            );
          })}
        </Box>
        <Typography variant="caption" component="p" color="textSecondary" sx={{ mt: 1 }}>
          Today is highlighted. Dots mark pickup deadlines.
        </Typography>
      </Box>

      <Box component="section" id="libraries" aria-labelledby="libraries-title">
        <Typography id="libraries-title" variant="h2" sx={{ mb: 1 }}>
          Your libraries
        </Typography>
        <List disablePadding>
          {readyBooks.map(({ title, library }) => (
            <ListItem key={library.name} disableGutters alignItems="flex-start">
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'library.shell', color: 'primary.main' }}>
                  <LocalLibraryOutlined />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={library.name}
                secondary={
                  <>
                    {library.address}
                    <br />
                    Open {library.hours}
                    <br />
                    Waiting for you: <em>{title}</em>
                  </>
                }
                slotProps={{ primary: { variant: 'subtitle1' } }}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </>
  );
}

export default SidePanel;
