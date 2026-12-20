import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import AppShell from './AppShell';
import type { Screen } from './AppShell';
import OverviewPage from './OverviewPage';
import ReviewPage from './ReviewPage';
import SummaryPage from './SummaryPage';
import { COPY, ORIGINAL, START, blockedBecause, byId, listed } from './data';
import type { Id, Review } from './data';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/expenses-v3/';
const here = () => window.location.search;

const TITLES: Record<Screen, string> = { overview: 'Good morning, Jordan', review: 'Expense review', summary: 'Review summary' };

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [review, setReview] = useState<Review>(START);
  const [selected, setSelected] = useState<Id[]>([]);
  const [justConfirmed, setJustConfirmed] = useState<Id[]>([]); // for the success message

  const params = new URLSearchParams(search);
  const step = params.get('step');
  const screen: Screen = step === 'review' || step === 'summary' ? step : 'overview';
  // An unknown address, or the merged-away copy, shows the dinner.
  const asked = params.get('id');
  const id = listed(review).find((e) => e.id === asked)?.id ?? ORIGINAL;
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(screen === 'overview' ? 'Expense overview' : TITLES[screen], 'Team expenses');

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setSearch(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setJustConfirmed([]);
  }

  const goTo = (next: Screen) => go(next === 'overview' ? '' : `?step=${next}`);
  const open = (next: Id) => go(`?step=review&id=${next}`);

  // After any change, ticks stay only on expenses that can still be approved.
  function change(next: Review) {
    setReview(next);
    setSelected(selected.filter((x) => x !== COPY && !blockedBecause(byId(x), next)));
  }

  return (
    <AppShell
      screen={screen}
      onGo={goTo}
      onStartOver={() => {
        setReview(START);
        setSelected([]);
        goTo('overview');
      }}
    >
      {screen === 'overview' && (
        <OverviewPage review={review} onOpen={open} onSummary={() => goTo('summary')} />
      )}
      {screen === 'review' && (
        <ReviewPage
          key={id}
          id={id}
          review={review}
          onChange={change}
          onOpen={open}
          onSummary={() => goTo('summary')}
          // Approving happens right here: you stay on the expense and see it turn "Approved".
          onApprove={(approve) => change({ ...review, approved: [...review.approved, approve] })}
        />
      )}
      {screen === 'summary' && (
        <SummaryPage
          review={review}
          selected={selected}
          justConfirmed={justConfirmed}
          onSelect={setSelected}
          onConfirm={() => {
            setJustConfirmed(selected);
            change({ ...review, approved: [...review.approved, ...selected] });
          }}
          onBack={() => goTo('overview')}
          onOpen={open}
        />
      )}
    </AppShell>
  );
}

export default App;
