import BriefPage from './BriefPage';
import StartPage from './StartPage';
import { readyTasks } from './showcase';

function App() {
  const id = new URLSearchParams(window.location.search).get('task');
  // Hidden pieces have no brief page yet, so their links fall back to the start page.
  const task = readyTasks.find((item) => item.id === id);

  // Both pages have their own side panel, so there is no shared top bar any more.
  return task ? <BriefPage task={task} /> : <StartPage />;
}

export default App;
