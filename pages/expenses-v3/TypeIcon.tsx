import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import LunchDiningOutlinedIcon from '@mui/icons-material/LunchDiningOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import TrainOutlinedIcon from '@mui/icons-material/TrainOutlined';
import Avatar from '@mui/material/Avatar';
import { alpha } from '@mui/material/styles';
import type { Expense } from './data';

const icons = {
  Hotel: HotelOutlinedIcon,
  Train: TrainOutlinedIcon,
  Taxi: DirectionsCarOutlinedIcon,
  Dinner: RestaurantOutlinedIcon,
  Lunch: LunchDiningOutlinedIcon,
};

// The small round picture of the kind of expense.
function TypeIcon({ type }: { type: Expense['type'] }) {
  const Icon = icons[type];
  return (
    <Avatar sx={(theme) => ({ bgcolor: alpha(theme.palette.primary.main, 0.12), color: 'primary.main' })} aria-hidden>
      <Icon />
    </Avatar>
  );
}

export default TypeIcon;
