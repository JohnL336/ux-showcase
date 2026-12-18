import { yoga, yogaInstructor, yogaWhen, yogaWhereRest } from './classData';
import Detail from './Detail';

// "When", "Where" and "Instructor": used on the review and the confirmation screens.
function YogaDetails() {
  return (
    <>
      <Detail label="When">{yogaWhen}</Detail>
      <Detail label="Where">
        {yoga.room}
        {yogaWhereRest}
      </Detail>
      <Detail label="Instructor">{yogaInstructor}</Detail>
    </>
  );
}

export default YogaDetails;
