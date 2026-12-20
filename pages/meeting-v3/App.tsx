import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import AppShell from './AppShell';
import EditDrawer from './EditDrawer';
import OverviewPage from './OverviewPage';
import SentPage from './SentPage';
import type { Sent } from './SentPage';
import SharePage from './SharePage';
import { consultant, initialItems, initialQuestions, initialSummary, WRONG_ITEM } from './meetingData';
import type { ActionFields, ActionItem, Status } from './meetingData';
import { stalePoint, suggestedText } from './meetingLogic';
import { buildSharedCopy } from './shareModel';
import type { ShareSettings } from './shareModel';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const BASE = import.meta.env.BASE_URL;
const OVERVIEW = BASE + 'pages/meeting-v3/';
const SHARE = OVERVIEW + '?step=share';
const CONFIRM = OVERVIEW + '?step=confirm';
const SENT = OVERVIEW + '?step=sent';
const editAddress = (id: number) => `${OVERVIEW}?step=edit&item=${id}`;

const here = () => window.location.pathname + window.location.search;

function App() {
  const [path, setPath] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [items, setItems] = useState(initialItems);
  const [summary, setSummary] = useState(initialSummary);
  const [summaryStatus, setSummaryStatus] = useState<Status>('ai');
  const [questions, setQuestions] = useState(initialQuestions);
  const [settings, setSettings] = useState<ShareSettings>({
    ...consultant,
    includeActions: true,
    includeQuestions: false,
    includeUnchecked: false,
    expiryDays: 14,
  });
  const [sent, setSent] = useState<Sent | null>(null);
  // Step 2 opens only once "Share with someone outside" has been pressed.
  const [started, setStarted] = useState(() => ['share', 'confirm'].includes(new URLSearchParams(here().split('?')[1]).get('step') ?? ''));
  // The little message at the bottom, with an Undo button after a bulk confirmation.
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);

  const params = new URLSearchParams(path.split('?')[1]);
  const step = params.get('step');
  const editing = step === 'edit' ? items.find((i) => i.id === Number(params.get('item') ?? WRONG_ITEM)) : undefined;
  const showSent = step === 'sent' && sent !== null;
  // "sent" without anything shared (for example after a reload) goes back to the sharing choices.
  const sharing = step === 'share' || step === 'confirm' || (step === 'sent' && sent === null);

  // Compare what they were sent with what the same choices would give now.
  const changedSinceShare =
    sent !== null && JSON.stringify(buildSharedCopy(sent.settings, summary, items, questions)) !== JSON.stringify(sent.copy);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setPath(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  // A new page starts at the top. Opening and closing the editing panel keeps your place.
  const screen = showSent ? 'sent' : sharing ? 'share' : 'overview';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName({ overview: 'Meeting overview', share: 'Share outside the company', sent: 'Shared' }[screen], 'Meeting assistant');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  function go(next: string) {
    window.history.pushState(null, '', next);
    setPath(next);
  }

  const say = (text: string, undo?: () => void) => setNotice({ text, undo });
  const prototype = (what: string) => say(`${what}: not part of this prototype.`);

  // Undo only touches what was just confirmed, and leaves anything edited since.
  function confirmItems(ids: number[]) {
    setItems((now) => now.map((i) => (ids.includes(i.id) ? { ...i, status: 'verified' } : i)));
    say(`Action items confirmed: ${ids.length}`, () => {
      setItems((now) => now.map((i) => (ids.includes(i.id) && i.status === 'verified' ? { ...i, status: 'ai' } : i)));
      setNotice(null);
    });
  }

  function confirmQuestions() {
    const ids = questions.filter((q) => q.status === 'ai').map((q) => q.id);
    setQuestions((now) => now.map((q) => (ids.includes(q.id) ? { ...q, status: 'verified' } : q)));
    say(`Open questions confirmed: ${ids.length}`, () => {
      setQuestions((now) => now.map((q) => (ids.includes(q.id) ? { ...q, status: 'ai' } : q)));
      setNotice(null);
    });
  }

  function updateItem(id: number, change: Partial<ActionItem>) {
    const next = items.map((i) => (i.id === id ? { ...i, ...change } : i));
    setItems(next);
    // If the summary now disagrees with the item, it has to be checked again.
    const stale = Boolean(stalePoint(summary, next));
    if (stale) setSummaryStatus('ai');
    return stale;
  }

  function saveItem(id: number, fields: ActionFields) {
    const stale = updateItem(id, { ...fields, status: 'edited' });
    say(stale ? 'Saved. The summary needs an update.' : 'Saved. Marked “Edited by you”.');
    go(OVERVIEW);
  }

  function updateSentence() {
    const point = stalePoint(summary, items);
    if (!point) return;
    const { owner, task, due } = items.find((i) => i.id === point.itemId)!;
    setSummary(summary.map((p) => (p.id === point.id ? { ...p, owner, task, due, text: suggestedText(point, items) } : p)));
    say('Sentence updated. Read the summary, then confirm it.');
  }

  return (
    <AppShell
      step={showSent ? 2 : sharing ? 1 : 0}
      reachable={[true, started, sent !== null]}
      onStep={(i) => go([OVERVIEW, SHARE, SENT][i])}
      onHome={() => go(OVERVIEW)}
    >
      {screen === 'overview' && (
        <OverviewPage
          items={items}
          summary={summary}
          summaryStatus={summaryStatus}
          questions={questions}
          sharedWith={sent ? sent.settings.name.trim() || sent.settings.email : null}
          changedSinceShare={changedSinceShare}
          onShare={() => { setStarted(true); go(SHARE); }}
          onViewShared={() => go(SENT)}
          onEdit={(id) => go(editAddress(id))}
          onConfirmItem={(id) => updateItem(id, { status: 'verified' })}
          onConfirmItems={confirmItems}
          onConfirmQuestions={confirmQuestions}
          onVerifyQuestion={(id) => setQuestions(questions.map((q) => (q.id === id ? { ...q, status: 'verified' } : q)))}
          onVerifySummary={() => setSummaryStatus('verified')}
          onSaveSummary={(points) => {
            setSummary(points);
            setSummaryStatus('edited');
          }}
          onUseSuggestion={updateSentence}
          onPrototype={prototype}
        />
      )}

      {editing && (
        <EditDrawer
          key={editing.id}
          item={editing}
          summary={summary}
          onClose={() => go(OVERVIEW)}
          onSave={(fields) => saveItem(editing.id, fields)}
          onRestore={() => {
            updateItem(editing.id, { ...editing.original, status: 'ai' });
            say('AI version restored. It counts as unchecked again.');
            go(OVERVIEW);
          }}
        />
      )}

      {screen === 'share' && (
        <SharePage
          settings={settings}
          onSettings={setSettings}
          summary={summary}
          summaryStatus={summaryStatus}
          items={items}
          questions={questions}
          confirming={step === 'confirm'}
          onReview={() => go(CONFIRM)}
          onCancelReview={() => go(SHARE)}
          onSend={(copy) => {
            setSent({ copy, settings });
            go(SENT);
          }}
          onVerifySummary={() => setSummaryStatus('verified')}
          onBack={() => go(OVERVIEW)}
        />
      )}

      {showSent && (
        <SentPage
          sent={sent}
          onBack={() => go(OVERVIEW)}
          onStop={() => {
            setSent(null);
            say('Sharing stopped (prototype only).');
            go(OVERVIEW);
          }}
        />
      )}

      <Snackbar
        open={notice !== null}
        message={notice?.text}
        autoHideDuration={6000}
        onClose={(_, reason) => reason !== 'clickaway' && setNotice(null)}
        action={
          notice?.undo && (
            <Button size="small" onClick={notice.undo} color="inherit">
              Undo
            </Button>
          )
        }
      />
    </AppShell>
  );
}

export default App;
