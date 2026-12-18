# SaaS prototype playbook

How to make a SaaS prototype in this repo the way the **Agent Builder** (`pages/agent-builder/`) was made: researched on Mobbin, built screen by screen in MUI, accessibility-checked, shown in Storybook and committed to its own branch.

Use this file as the handoff for a new chat. Paste the [kickoff prompt](#kickoff-prompt) and Claude has everything it needs.

---

## 1. What you get

| Piece | Where |
|---|---|
| Empty starter app (shell, list, editor, results screen, onboarding, theme, mock data, stories) | `templates/saas-starter/` |
| Script that copies the starter and adds it to the start page | `scripts/new-saas.mjs` |
| The finished reference to copy patterns from | `pages/agent-builder/` |
| Storybook with the accessibility panel | `npm run storybook` → http://localhost:6006 |

The starter already includes these, so they never need building again:
- A sidebar on desktop that turns into a drawer on phones.
- The app filling the window under the "Back to the task" strip.
- Focus moving to the page heading on every screen change.
- Toasts with undo.
- A setup checklist driven by what the person does.
- A sticky editor header, steps and save footer, with saving on the way out.
- Empty states and status chips.
- Colours that pass WCAG AA.

## 2. Start a new app (2 minutes)

```powershell
node scripts/new-saas.mjs invoice-studio "Billfold" "Send your first invoice" "Create, send and chase an invoice in two minutes." --item invoice --topic Money
```

- `invoice-studio` is the folder name and URL (lower case, dashes).
- `"Billfold"` is the product name shown in the app. It's invented, never a real brand.
- `--item` / `--items` set the main object's name, which replaces "item" in all the copy.
- `--topic` sets the group on the start page: `Work`, `Money`, `Everyday & travel` or `Health`.

Then open `http://localhost:5173/pages/invoice-studio/`. The app runs straight away with sample data.

The script never overwrites anything. To undo it, delete `pages/<id>/` and `src/home/tasks/<id>.txt`, then revert `src/home/taskList.ts`, `showcase.ts` and `guides.ts`.

## 3. The process (the order matters)

Each step is one chat message from you ("Yes, build it", "Yes, Agents list", …). Claude builds it, checks it in the browser, and offers the next step.

| # | Step | What happens | Done when |
|---|---|---|---|
| 0 | **Questions** | Claude asks 3–4 questions: who it's for, the one job v1 does, the core object, what "success" looks like. | Answers are recorded in the brief |
| 1 | **Mobbin research** | 2–4 searches for the **core screen** (not the whole app). Claude names 5–9 real products and the 4–6 patterns the best ones share. | Patterns are in the brief's Scenario |
| 2 | **Scaffold + brief** | Runs `new-saas.mjs`, fills `src/home/tasks/<id>.txt` from the template, picks the accent colour and font. | The app opens, and the brief shows on the start page |
| 3 | **Core editor screen** | `DetailPage.tsx`: named steps, a live preview or result beside the form at lg+, a "Write it for me" style helper, and save/discard/publish. **This is where the value is, so it comes first.** | Every control does something visible |
| 4 | **List screen** | `ListPage.tsx`: search, status filter, cards with a menu (edit/duplicate/delete with undo), templates, an empty state. | Template → editor → back works |
| 5 | **Storybook** | A story for every screen and state, plus the component stories (cards, steps, tiles). | Every story renders, and the a11y panel is clean |
| 6 | **Results screen** | `ActivityPage.tsx`: stat tiles, list + detail (list → detail on phones), "needs attention" filter, a fix flow that feeds back into the core object. | Fixing one item updates the counts everywhere |
| 7 | **Onboarding** | `Onboarding.tsx`: three questions with a live preview, ending in a working object. Always has "Skip setup". Set `onboarding` to `true` in App. | New user → working thing in under 2 minutes |
| 8 | **Polish pass** | axe audit of every screen, fixes for contrast, headings, landmarks and labels, a real setup checklist, sticky headers, mobile at 375px. | axe shows 0 violations on every screen |
| 9 | **Ship** | Typecheck, build the exact commit, commit to its own branch, push, PR link. | The branch is pushed and the PR link is sent |

Why this order works: the core screen tests the idea before anything else exists. The list and results screens are cheap once the data model is settled. Onboarding is designed last, because only then do you know what "a working thing" is.

## 4. Design rules (what made the Agent Builder good)

**Audience:** non-technical business users. Write like a helpful person, not a developer tool.
- No jargon on screen (no "model", "temperature", "prompt"). Advanced settings sit in a collapsed "Advanced" accordion with "The defaults work well".
- Every empty field has an example inside it ("For example: …").
- Every hard text field has a helper ("Write it for me", mock-drafted in about 1 second).
- Show the effect of a change straight away (a live preview, a counter, a result).
- Pick from chips or cards instead of typing where possible. Limit choices ("up to three").
- Never lose work: save on the way out, offer undo instead of "Are you sure?", keep a clear "Unsaved / Draft / Live" chip.
- Each empty state says what goes there and offers exactly one next action.

**Layout:**
- Grey canvas (`#F6F6F8`), white working surface, one accent colour, radius 10.
- Settings on the left, preview or result on the right at `lg`. Below that, the preview opens in a drawer from a "Test" button.
- Form column max 680px, list pages max 1120px.
- Sticky header and steps, with a sticky footer for save state and actions.
- At 375px nothing scrolls sideways, and footer buttons fit (the long status text hides).

**Accessibility (part of "done", not an extra):**
- Exactly one `h1` per screen, inside `<main>`. Section titles are `h2`. Text inside buttons is `component="span"`.
- Landmarks: `<nav aria-label="Main">`, `<main>`.
- Every control has a name that includes its visible text. Colour choices are read as names ("Teal"), not hex codes.
- Badges carry hidden text ("3 need attention"). Progress bars have an `aria-label`.
- Text on pale tints uses the dark success and warning colours from the theme (≥ 4.5:1).

**Mock data (`data.ts`):**
- Invented people and companies only.
- Enough rows to show every state: empty, draft, live, needs attention, rated down.
- Mock AI is deterministic and uses the user's input, so changes visibly matter.

**Code:**
- MUI v9 with the `slotProps` API, Box/Stack with CSS grid (no Grid component).
- `import type { ReactNode }`, not `React.ReactNode`.
- App.tsx holds all state, and screens get data and callbacks only.
- Every screen and component that's exported has a story.

## 5. Checks before each step is "done"

**Typecheck:** `tsc -b` only covers `src/`, so pages need a temporary config:
```bash
cd /d/WEB/mui-record && printf '{ "extends": "./tsconfig.app.json", "compilerOptions": { "noEmit": true }, "include": ["pages/<id>", ".storybook"] }' > tsconfig.tmp.json && npx tsc -p tsconfig.tmp.json; rm tsconfig.tmp.json
```

**Browser:** open the page at 1440×900 and at 375 (mobile preset). Click through the step's main flow.

**axe:** paste in the page's devtools or through the browser tool. Ignore `landmark-unique`, which is caused by the site's own strip.
```js
await new Promise(r => { const s = document.createElement('script'); s.src = '/node_modules/axe-core/axe.min.js'; s.onload = r; document.head.appendChild(s) });
(await axe.run(document, { resultTypes: ['violations'] })).violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`)
```

**Storybook:** open the story, Accessibility tab → "No accessibility violations found."

**Start-page picture** (needs the dev server on 5173):
```powershell
powershell -ExecutionPolicy Bypass -File scripts\update-previews.ps1 <id>
```

## 6. Shipping

- Never commit to `main` directly: `main` deploys GitHub Pages. Make a branch per app: `git switch -c <id>`.
- Commit **only that app's files**. The working copy often holds other uncommitted work. Shared files (`taskList.ts`, `showcase.ts`, `guides.ts`, `package.json`, `package-lock.json`) get only this app's lines, staged from a version built on `HEAD` (`git hash-object -w` + `git update-index --cacheinfo`).
- If `package.json` changes, regenerate a matching lock with `npm install --package-lock-only` in a temp folder. The deploy runs `npm ci`, which fails when they don't match.
- Before pushing, build the exact commit: `git checkout-index -a --prefix=<temp>/`, link `node_modules`, then `npm run build`.
- Commit messages end with the co-author line. Push with `git push -u origin <id>`, then send the PR link `https://github.com/JohnL336/mui-record/compare/main...<id>?expand=1`.

## 7. Known gotchas

| Problem | Fix |
|---|---|
| Port 5173 is held by another session's Vite (lock) | Use the `mui-record-alt` launch config: port 5175 with `--bypass-lock` |
| Blank page, "Invalid hook call" or "does not provide an export named …" after edits | Vite re-optimised its dependencies mid-edit. Stop and restart the dev server |
| PowerShell 5.1 mangles `’`, `…` and emoji when rewriting files | Edit with the Edit tool, Python or Node, never `Set-Content` |
| Text is cut off at the bottom of the sidebar | Keep the App shell's `offsetTop` measurement (it's in the starter) |
| Sidebar scrolls sideways | Long card text needs `whiteSpace: 'normal'` + `boxSizing: 'border-box'` (in the starter) |
| Mobbin plugin tools ask for auth | The **Mobbin connector** works without it. The `plugin:mobbin` server needs `/mcp` sign-in |

## 8. Planning five apps

Fill one row per app before the first chat. Keep each to **one job** for v1.

| id | Product name | Audience | The one job (v1) | Core object | Core screen to research on Mobbin | Topic |
|---|---|---|---|---|---|---|
| agent-builder | Helpmate | Small business owners | Answer customer questions from their documents | Agent | AI agent builder | Work |
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |

Ideas that suit this framework (a create/edit screen, a list, a results screen): invoicing, appointment booking pages, email campaigns, customer feedback / surveys, team onboarding checklists, social post scheduler, help-center builder, form builder, expense approvals, product-launch landing pages.

## Kickoff prompt

Paste this into a new chat. Fill the brackets, one app per chat works best.

```
Read D:\WEB\mui-record\docs\SAAS-PLAYBOOK.md and follow it exactly.
New SaaS app: [id] — "[Product name]" for [audience]. v1 does one job: [the one job].
Core object: [object]. Topic: [Work/Money/…].
Start with step 0 (ask me your questions), then step 1 (Mobbin research on the core screen).
Build screen by screen; after each screen check it in the browser and offer the next step.
Don't commit until I say so; then ship to its own branch as in section 6.
```
