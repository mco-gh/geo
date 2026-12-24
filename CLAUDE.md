# Geo

Static flashcard app: no build step, no runtime dependencies. See README.md for the layout and release steps.
Everything committed here is public at https://mco.dev/geo/, including this file and the tests.

## Tests

Run this after every change to the app, and make sure it passes before saying the work is done:

    npm test

- First time on a machine: `npm ci && npx playwright install chromium`
- One journey: `npm test -- 02-`
- Watch it in a visible browser: `npm run test:watch-browser`

The tests in `tests/` cover the app's 11 critical user journeys, one file each, in a real browser.

- **Don't change the tests without asking.** If one fails, fix the app. If the test is out of date
  because the app was meant to change, say so and ask first.
- Find things the way a user would: by role, label or visible text, never by id or CSS class.
- Start from seeded progress and the fixed date in `tests/helpers.js`, not the real clock.
- The front of a card never names the place, so turn it over (`rateAs`) to check which one it is.
- When adding a test, break the app on purpose to check that the test can fail.

Two hooks in `.claude/settings.json` back this up: one asks the user before any change to the tests or
their setup, and one runs `npm test` before Claude finishes if the app or tests changed.
