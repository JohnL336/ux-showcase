import AppShell from './AppShell'
import Onboarding from './Onboarding'
import { useAppState } from './state'

// Budget Coach: a responsive prototype that teaches budgeting and saving by doing.
// The Mobbin research behind each pattern is in RESEARCH.md.
export default function App() {
  const store = useAppState()
  return store.state.onboarded ? <AppShell store={store} /> : <Onboarding store={store} />
}
