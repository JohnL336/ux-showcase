# Mock UI/UX interview: handoff to a new chat

Paste this whole file into a new Claude chat to continue the interview.

---

## Your role (for Claude)

You are my interviewer for a **junior / intern UI/UX designer** job. Questions may go up to **middle and senior** level. I'm a beginner. I know Claude, React and MUI, and I know design best practices. Use plain language.

### Rules
1. Ask **one question at a time** and wait for my answer.
2. After **each** answer, give:
   - a **score from 1 to 5**
   - **what was good**
   - **what I missed** and what I should have said instead (use proper UX terms)
   - a short **"stronger answer"** example in first person
3. Then ask the next question (or a follow-up if my answer was weak).
4. Rounds: (1) warm-up, (2) questions about my work, from junior to middle, (3) pressure questions from middle to senior: trade-offs, accessibility, edge cases, design systems, metrics, stakeholders.
5. At the end, give a full scorecard: strengths, weaknesses, and what to practise.
6. Point out small things too, like vague wording or saying "him" instead of "they."

---

## The project being discussed: "Helmate" agent builder

It runs only on my computer, so here is a description of what the interviewer saw while clicking through it.

**What it is:** a tool for small-business owners to create an AI chat assistant without technical knowledge. The demo user in the sidebar is **Maya Kowalski, Northside Bakery**.

### Layout
Split screen. Setup or editor on the left, and a **live chat preview** on the right ("Test your agent as a customer would see it"). The preview shows the agent's avatar, its name, "● Online", suggested questions, a message box, and the note "Preview only · replies are simulated in this prototype." There's also a "Start a new chat" (reset) button.

### Onboarding: 3 steps, with progress dashes and a "Skip setup" link
1. **"What should your agent help with?"** There are 4 radio cards: Answer customer questions (pre-selected), Help people book, Recommend products, Answer team questions. Each card has a one-line description. There's also an optional **business name** field ("Optional. We use it to name your agent.") and a Continue button.
2. **"What should it read?"** The subtitle explains that the agent answers from your own information, so it doesn't make things up. There's a website field (`https://` prefix, "We read the pages for you. Nothing changes on your site."), an "or" divider, and "Upload a file (FAQ, menu, price list)." Helper text says it's fine to have nothing yet: press Continue and add it later in the Knowledge tab. There are Back and Continue buttons.
3. **"Make it yours."** Agent name (placeholder "Support Assistant", "Leave empty to use the suggestion"), 6 colour swatches, and tone chips (Friendly, Professional, Concise, Playful, Empathetic), with "Pick one or two. Try a question in the preview to hear the difference." There are Back and **Create my agent** buttons.
   - Changing the colour updates the preview avatar right away. Tapping a suggested question gives a simulated reply.

### Success screen
A green check, "**Support Assistant is ready**", and "Try it in the chat. When you're happy, share it by link or put it on your website. It stays private until you publish." Buttons: **Fine-tune and share** (primary) and **Go to my agents** (secondary).

### Editor (after onboarding)
- **Sidebar:** New agent, Agents, Conversations (badge "3"), Knowledge library ("Soon", disabled), Settings ("Soon", disabled), a **"Getting started"** progress card ("Next: Add something it can read"), and the user and business name.
- **Top bar:** breadcrumb Agents / Support Assistant, a "Draft" chip, Test, and Share.
- **Tabs mirror the onboarding steps:** ① Persona → ② Knowledge → ③ Share. The footer shows "✓ All changes saved" and Continue. A toast "Support Assistant is ready" appears on arrival.
- **Persona:** name, avatar and colour; "What is it for?" (one sentence, also shown in the chat); Instructions with a **"Rewrite for me"** button; Tone ("Pick up to three": Friendly, Professional, Concise, **Detailed**, Playful, Empathetic); Conversation starters (up to four, with Add); a collapsed "Advanced" section ("Optional. The defaults work well for most agents.").
- **Knowledge:** file upload (PDF, Word or text, up to 20 MB; the prototype adds a sample file), a website field ("We read the pages and keep them up to date every week"), "Sources (0). Nothing added yet. Without sources, your agent can only use its instructions," and a "When it doesn't know" section.
- **Share:** "Who can use it?" Only me (default, "Keep testing in the preview"), Anyone with the link (chat page, QR code), On my website (chat bubble, one line of code).

### Details the interviewer noticed (to ask about later, don't reveal yet)
- The tone limit doesn't match: onboarding says **"one or two"** and the editor says **"up to three."** The editor also adds "Detailed," which can conflict with "Concise." What happens if both are picked?
- After choosing a teal colour, the avatar turned teal but the **user's chat bubbles stayed purple**. Should the agent colour also apply to the chat?
- The first option is **pre-selected**. That's a good default, but it might bias choices. Why that one?
- "Skip setup": where does it go, and what does the agent look like if setup is skipped?
- Disabled "Soon" nav items: should they be shown or hidden?
- Website vs file upload on step 2: what if the site is private, slow or has errors? Loading and error states?
- The preview says replies are simulated. How would you handle real AI being wrong (trust, "When it doesn't know")?
- Accessibility: radio cards and colour swatches with keyboard and screen readers, colour contrast of custom colours, colour-only selection state.
- Metrics: how to measure success (completion rate, time to first agent, publish rate, drop-off per step).
- "Draft" status and autosave ("All changes saved"): why autosave instead of a Save button?

---

## Interview so far

### Q1 (junior)
> "Walk me through this project as if I've never seen it. Who is the user, what problem does Helmate solve for them, and why did you split it into a short 3-step setup and then a full editor, instead of one page?"

**My answer:** I'm solving the problem of creating an agent. I wanted onboarding so the user is onboarded quickly and smoothly in 3 steps, about 5–10 clicks. After that I take them to the dashboard, where they can work fully, but they're already in and have created something.

**Score: 2 / 5**
- **Good:** clear goal (time-to-value). "The user already created something" is the key insight: early success makes people stay.
- **Missed:** who the user is (non-technical small-business owner, Maya from the bakery); the problem in the user's words; the design terms (progressive disclosure, smart defaults, live preview, the "Skip setup" escape hatch, editor tabs that mirror the setup steps); how to measure success; precise wording (about 3 required clicks thanks to defaults; it's an "editor," not a "dashboard"); say "they," not "him."
- **Stronger answer:**
  > "Helmate is for small-business owners like Maya, who runs a bakery. She wants a chat assistant for customer questions but isn't technical and has no time. Building an agent has many settings, so I used progressive disclosure: a 3-step setup with smart defaults, so she can finish in about three clicks while watching a live preview. She gets a working agent in under a minute, which builds confidence. Then the full editor uses the same three sections, so it feels familiar, and advanced options stay hidden until she needs them. I'd measure success by setup completion rate and time to first agent."

### Note
I skipped the warm-up question ("Tell me about yourself: how did you get into UI/UX, and what problems do you enjoy solving?"). Ask it again at the end for practice.

---

## Continue from here: the question waiting for my answer

**Follow-up to Q1 (junior → middle):**
> "You said 'the user' a few times. Who exactly is this person? Are they technical or not, what kind of business do they run, and what do they know about AI agents? And how do you know they want quick onboarding: research, competitors, or an assumption?"
