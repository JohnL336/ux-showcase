# Budget Coach: research notes (Mobbin, Dec 2026)

References are iOS unless noted; Mobbin's web results for "budgeting dashboard" were mostly B2B tools, so only Revolut (web) is used there.

## Flows reviewed

| App | Flow | What stood out |
|---|---|---|
| [Buddy](https://mobbin.com/flows/19c0e045-4a68-4a94-88b6-b978abb29f6f) | Creating a budget | One category per screen; header shows "$X left of income" while you assign; copy says estimates are fine; "Skip setup" offered up front |
| [Rocket Money](https://mobbin.com/flows/d4cc0f80-7fe5-4bcb-b0d7-64617e591927) | Setting up budgeting | Recommends the *lowest* monthly earnings as the safe income; progress bar; setup finished later via a dashboard checklist (5/7) |
| [Copilot](https://mobbin.com/flows/786e10d4-177c-4b47-97da-3247ae1b7948) | Setting budgets | Pre-filled category budget to review, not build from zero |
| [Copilot](https://mobbin.com/flows/20dbd3de-9e06-4995-bbea-24a15305125b) | Setting a goal | "Recommended" goals (Emergency fund first); target month picker shows "You need to save $X/month" live; "Recommended date based on cash flow" |
| [KOHO](https://mobbin.com/flows/b58170c4-3261-470e-a6f2-522deb3757b0) | Creating a goal | Empty state with one CTA; amount on its own screen; goal card with progress + next deposit |
| [PayPal](https://mobbin.com/flows/0992a3f0-6ec3-481d-8ef2-c7d6fa1d2e4d) | Creating a goal | "Learn more" article cards next to the savings tools |
| [Monzo](https://mobbin.com/flows/8ea712b4-35df-4e50-bf84-cf798e4213c6) | Summary | Big ring with "£87 left to spend", days to go, "you're set to have £38 left over" |

Screens: [Cleo habits intro](https://mobbin.com/screens/68050892-6e3c-4c15-8779-dfe174be1052), [Kit lesson topics](https://mobbin.com/screens/424d9670-3491-4e12-a692-170918412b40), [Up saver calc](https://mobbin.com/screens/43f50b0f-c667-404f-8d39-f5c22e0bafc6), [Nutmeg goal chips](https://mobbin.com/screens/b42f0a5a-96f0-4cfe-8fe4-f7beae80090b), [Revolut web analytics](https://mobbin.com/screens/9b019468-ba9a-4943-884e-70ec2479eaef).

## Recurring patterns

1. One question per screen with a visible progress bar.
2. A recommended default (split, income, goal) so the user edits rather than invents.
3. Live feedback while entering numbers (left of income, $/month needed).
4. Setup continues on the home screen as a checklist instead of a long onboarding.
5. One big "left to spend" number as the home anchor.
6. Goals: preset list, amount, date, then a progress card.

## What the strongest apps do differently

- **Copilot** turns the goal date into advice: it computes the monthly amount and proposes a date that fits.
- **Rocket Money** chooses the *safe* number for you (lowest month) and explains why.
- **Buddy** keeps the running remainder in the header, which teaches "every dollar gets a job" without a lesson.
- **Monzo** answers the only daily question, "how much can I still spend?", in one glance.

## How the prototype applies it

- First run is 3 steps (income, split, first goal), no sign-up or bank link, with a "why this matters" tip on every step (side panel on desktop, inline on phones). "Explore with sample numbers" skips setup entirely.
- 50/30/20 is preselected; custom sliders keep the total at 100% and warn below 10% savings.
- Goal form shows $/month live, checks it against the savings budget and offers a recommended month.
- Home: left-to-spend ring with a daily allowance, setup checklist (5 items), next lesson, goals, recent activity.
- Learn: 5 two-to-three-minute lessons, each ending with a check question and a "try it now" action that opens the related tool.
