import { yoga, yogaInstructor, yogaWhen, yogaWhereRest } from './classData';
import Detail from './Detail';

// "When", "Where" and "Instructor": used in the booking panel and on the confirmation screen.
function YogaDetails() {
  return (
    <>
      <Detail label="When">
        <strong>{yogaWhen}</strong>
      </Detail>
      <Detail label="Where">
        <strong>{yoga.room}</strong>
        {yogaWhereRest}
      </Detail>
      <Detail label="Instructor">{yogaInstructor}</Detail>
    </>
  );
}

export default YogaDetails;
