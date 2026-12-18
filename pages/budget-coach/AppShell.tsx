import { useState, type ReactNode } from 'react'
import {
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Fab,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PieChartRoundedIcon from '@mui/icons-material/PieChartRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded'
import { Logo } from './components'
import { AddExpenseDialog, AddToGoalDialog, EditPlanDialog, LessonDialog, NewGoalDialog } from './dialogs'
import { LESSONS, type LessonAction } from './lessons'
import { BudgetPage, GoalsPage, HomePage, LearnPage, type Tab, type UI } from './pages'
import type { Store } from './state'

const DRAWER = 248

type DialogState =
  | { kind: 'expense' }
  | { kind: 'goal-add'; id: string }
  | { kind: 'goal-new' }
  | { kind: 'plan' }
  | { kind: 'lesson'; id: string }
  | { kind: 'reset' }
  | null

export default function AppShell({ store }: { store: Store }) {
  const theme = useTheme()
  const desktop = useMediaQuery(theme.breakpoints.up('md'))
  const [tab, setTab] = useState<Tab>('home')
  const [dialog, setDialog] = useState<DialogState>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [menu, setMenu] = useState<HTMLElement | null>(null)

  const lessonsLeft = LESSONS.filter((l) => !store.state.lessonsDone.includes(l.id)).length

  const go = (t: Tab) => {
    setTab(t)
    window.scrollTo({ top: 0 })
  }
  const ui: UI = {
    go,
    openExpense: () => setDialog({ kind: 'expense' }),
    openAddToGoal: (id) => setDialog({ kind: 'goal-add', id }),
    openNewGoal: () => setDialog({ kind: 'goal-new' }),
    openPlan: () => setDialog({ kind: 'plan' }),
    openLesson: (id) => setDialog({ kind: 'lesson', id }),
  }
  const close = () => setDialog(null)
  const onLessonAction = (a: LessonAction) => (a === 'expense' ? ui.openExpense() : go(a))

  const nav: { value: Tab; label: string; icon: ReactNode }[] = [
    { value: 'home', label: 'Home', icon: <HomeRoundedIcon sx={{ fontSize: 22 }} /> },
    { value: 'budget', label: 'Budget', icon: <PieChartRoundedIcon sx={{ fontSize: 22 }} /> },
    { value: 'goals', label: 'Goals', icon: <TrackChangesRoundedIcon sx={{ fontSize: 22 }} /> },
    {
      value: 'learn',
      label: 'Learn',
      icon: (
        <Badge color="secondary" variant="dot" invisible={lessonsLeft === 0}>
          <SchoolRoundedIcon sx={{ fontSize: 22 }} />
        </Badge>
      ),
    },
  ]

  const Page = { home: HomePage, budget: BudgetPage, goals: GoalsPage, learn: LearnPage }[tab]

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '100vh' }}>
      {desktop ? (
        <Drawer
          variant="permanent"
          sx={{ width: DRAWER, flexShrink: 0 }}
          slotProps={{ paper: { sx: { width: DRAWER, position: 'sticky', top: 0, height: '100vh', borderRight: 1, borderColor: 'divider', bgcolor: 'background.default', p: 2 } } }}
        >
          <Box sx={{ px: 1, py: 1, mb: 2 }}>
            <Logo />
          </Box>
          <List disablePadding sx={{ display: 'grid', gap: 0.5 }}>
            {nav.map((n) => (
              <ListItemButton
                key={n.value}
                selected={tab === n.value}
                onClick={() => go(n.value)}
                sx={{ '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.dark' }, '&.Mui-selected:hover': { bgcolor: '#D5EBE1' } }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: 'inherit' }}>{n.icon}</ListItemIcon>
                <ListItemText primary={n.label} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ mt: 'auto', display: 'grid', gap: 1 }}>
            <Button variant="contained" startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />} onClick={ui.openExpense}>
              Log expense
            </Button>
            <Button size="small" color="inherit" startIcon={<RestartAltRoundedIcon sx={{ fontSize: 14 }} />} onClick={() => setDialog({ kind: 'reset' })} sx={{ color: 'text.secondary' }}>
              Start over
            </Button>
          </Box>
        </Drawer>
      ) : (
        <Box
          component="header"
          sx={{ position: 'sticky', top: 0, zIndex: 10, bgcolor: 'rgba(245,246,242,0.9)', backdropFilter: 'blur(10px)', borderBottom: 1, borderColor: 'divider' }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, height: 56 }}>
            <Logo />
            <IconButton aria-label="More" onClick={(e) => setMenu(e.currentTarget)} edge="end">
              <MoreVertRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      )}

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, pt: { xs: 3, md: 5 }, pb: { xs: '120px', md: 6 }, px: { xs: 2, sm: 3, md: 5 } }}>
        <Box sx={{ maxWidth: 1120, mx: 'auto' }}>
          <Page store={store} ui={ui} />
        </Box>
      </Box>

      {!desktop && (
        <>
          {(tab === 'home' || tab === 'budget') && (
            <Fab color="primary" aria-label="Log expense" onClick={ui.openExpense} sx={{ position: 'fixed', right: 16, bottom: 88 }}>
              <AddRoundedIcon sx={{ fontSize: 24 }} />
            </Fab>
          )}
          <Paper square elevation={0} sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10, borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}>
            <BottomNavigation showLabels value={tab} onChange={(_, v) => go(v)} sx={{ height: 64 }}>
              {nav.map((n) => (
                <BottomNavigationAction key={n.value} value={n.value} label={n.label} icon={n.icon} />
              ))}
            </BottomNavigation>
          </Paper>
          <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
            <MenuItem
              onClick={() => {
                setMenu(null)
                ui.openPlan()
              }}
            >
              Edit plan
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenu(null)
                setDialog({ kind: 'reset' })
              }}
            >
              Start over
            </MenuItem>
          </Menu>
        </>
      )}

      {/* Dialogs. Form dialogs mount only while open, so they always start from the latest state. */}
      <AddExpenseDialog open={dialog?.kind === 'expense'} onClose={close} store={store} notify={setToast} />
      <AddToGoalDialog goalId={dialog?.kind === 'goal-add' ? dialog.id : null} onClose={close} store={store} notify={setToast} />
      {dialog?.kind === 'goal-new' && <NewGoalDialog open onClose={close} store={store} notify={setToast} />}
      {dialog?.kind === 'plan' && <EditPlanDialog open onClose={close} store={store} notify={setToast} />}
      <LessonDialog lessonId={dialog?.kind === 'lesson' ? dialog.id : null} onClose={close} store={store} onAction={onLessonAction} />

      <Dialog open={dialog?.kind === 'reset'} onClose={close} maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 800 }}>Start over?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            This clears your plan, goals, expenses and lesson progress from this browser.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              close()
              store.reset()
            }}
          >
            Clear everything
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!toast}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: desktop ? 'left' : 'center' }}
        sx={{ bottom: { xs: 96, md: 24 }, left: { md: DRAWER + 24 } }}
      />
    </Box>
  )
}
