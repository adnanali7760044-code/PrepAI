# PrepAI redesign - what changed

Nine rounds so far. The newest is described first.

- Round 9 (current): one question system for aptitude, technical and HR, with a
  checked question bank when the AI is unavailable.
- Round 8.1: every AI aptitude question is checked before it is shown.
- Round 8: blush and violet redesign of every page. Frontend look
  only.
- Round 7: fixes for emails that didn't arrive, password reset in two
  steps.
- Round 6: email codes for every new account, forgot password,
  Google sign-in removed.
- Round 5: Playfair Display font, clear reasons for AI failures,
   `npm run check`, header and text fixes, security updates.
- Round 4: vertical sidebar, Google sign-in and email checks,
   session dropdowns and saved preferences, a real code editor with sandboxed
   execution, a verified question bank, module headers, Cormorant Garamond.
- Round 3: black and liquid-chrome redesign (Cryptoverse-style reference).
- Round 2: Liquid Glass design system.
- Round 1: dark layout and the dashboard rebuild.

Anything below about Google sign-in or verification links (rounds 4 and 5) is
history: round 6 replaced it.

## How to run it

1. Copy your own `.env` file into the project root. **It is not included in
   this ZIP** on purpose, because it contains secrets. `.env.example` lists
   every setting, including the new optional ones below.
2. Install packages in **both** folders (round 4 added packages to both):
   ```bash
   npm install                  # project root (backend)
   cd prepAi-react
   npm install                  # frontend
   npm run dev
   ```
3. Start the backend as usual with `npm run dev` in the project root.
4. Run the backend tests with `npm test` in the project root (85 tests), and `npm run test:auth` for
   the full login test.

**Email is required from round 6 on:** without it nobody can sign up. The other
services are optional, and the app says so when one isn't set up.

---

## Round 9: questions and answers in every module

No new packages and no new `.env` settings. Old quizzes and interviews still open.

### One format

`utils/questionFormat.js` decides what a complete question is. AI questions, bank
questions, the database models and the screens all follow it.

| Kind | Must have |
|---|---|
| `mcq` | question, 4 different options, `correctAnswer` (0-3), explanation, difficulty |
| `written` | question, model answer, key points, explanation, follow-ups, difficulty |
| `hr` | question, purpose, sample answer, key points, structure (STAR example if it fits) |

A question that isn't complete isn't saved. A damaged one that is already saved
isn't shown: the learner is asked to start a new set.

### Where questions come from

1. `utils/questionSource.js` asks the AI first (`utils/gemini.js`).
2. Multiple choice goes through the answer check from round 8.1. Written technical
   answers get a second AI review for facts.
3. Anything missing comes from the question bank, and the page says so.

| Bank | Files | Contents |
|---|---|---|
| Aptitude | `data/questionBank/quantitative.js`, `logical.js`, `verbal.js` | 275 templates over 19 topics. Maths and logic questions get new numbers each time and the answer is calculated |
| Technical | `data/questionBank/technical/` | 14 subjects, 10 written and 10 multiple choice each. "General Technical" mixes them |
| HR | `data/questionBank/hr.js` | 42 questions in 5 categories |

To add a question, copy the format of the ones in the file and run `npm test`.

### Marking

- Multiple choice: the saved answer key, on the server.
- Written answers: Gemini. If it isn't available, a **basic check** looks for key
  points and structure. It can't judge meaning, so it is labelled "not AI", and
  "Try AI feedback again" asks Gemini later.
- An unanswered question scores 0. An empty answer can't count as option A any more.

### Screens

- One question at a time with numbers, Previous and Next.
- Options A to D, then the verdict, the right answer and the steps.
- Technical interviews can be written, multiple choice or mixed, and include C and
  Programming Fundamentals (15 subjects).
- Shared parts are in `prepAi-react/src/components/questions/`.
- Code editor: fast typing can't be replaced by slightly older text on a slow
  computer. Its look is unchanged.

An AI set now needs 2 Gemini requests (4 for a mixed interview), so a free key
reaches its limit sooner. The bank takes over when that happens.

---

## Round 8.1: aptitude answers

A learner got a question whose correct answer (41%) wasn't in the options. The
AI wrote the options before solving, and only the shape of its reply was checked.

- The AI now solves the question first and sends the answer, the sum and three
  wrong options. The server builds the four options, so the answer is always one
  of them.
- `utils/quizChecks.js` does the sum itself and refuses a different answer.
- The AI then solves the finished question again without seeing the marked
  answer. Questions where the two answers differ are removed and replaced.
- If too few questions pass after two rounds, the question bank fills the gap (since
  round 9).

A quiz now needs two Gemini requests instead of one (more if some are replaced).

---

## Round 8

Only the look of the frontend changed. The backend, database, API calls, login,
OTP, compiler, routes and `.env` settings are the same as in round 7.

### Where to change things

| What | File |
|---|---|
| Colours used in components | `prepAi-react/src/theme/tokens.js` |
| Colours used in CSS, page gradient, glass, buttons | `prepAi-react/src/styles/violet.css` |
| Material UI colours and heading fonts | `prepAi-react/src/theme/theme.js` |
| Fonts | `--font-heading` and `--font-body` in `src/index.css`, and `fonts` in `tokens.js` |
| Black code editor | `src/theme/editorTokens.js` and `src/theme/editorDarkTheme.js` |

`violet.css` loads after `liquid-glass.css` and only overrides its colours.
Anything inside `.editor-dark` keeps the original black look.

### What changed

- Colours: navy `#211747` text, violet `#7862C7` buttons, `#5541A3` for small
  violet text (easier to read), pink `#E9CECA` to lavender page background.
- Fonts: Playfair Display for headings and branding, Figtree for body text and
  controls, JetBrains Mono for code.
- The code editor stays black.
- The college logo has a transparent background and no frame.
- The 3D liquid sculpture is gone, so the `three` package was removed. One
  package was added for the body font: `@fontsource-variable/figtree`.
- Older pages passed layout settings (`alignItems`, `fontWeight` and so on) as
  props, which Material UI 9 ignores. They are now in `sx`, so those rows and
  buttons line up again and the console warning is gone.

After replacing the files, run `npm install` inside `prepAi-react` once.

---

## Round 7

### Why codes didn't arrive

1. `node --watch` ignores `.env`. A corrected SMTP password wasn't used until
   the backend was restarted by hand. `utils/envReload.js` now applies changes
   to a running backend. `SESSION_SECRET`, `PORT`, `MONGO_URL` and
   `FRONTEND_ORIGIN` still need a restart, and the log says so.
2. When no account had the address (for example `@gamil.com`, or an account
   made on another laptop, which has its own database), nothing was sent and
   nothing was logged. The backend window now says so. The browser still isn't
   told, so nobody can use the page to find out who has an account.

### Also fixed

- At start and after a change in `.env`, the backend logs in to the mail
  server and prints "Email is ready" or the exact reason it isn't, with the
  provider's own answer.
- If port 465 can't be reached, it tries 587, and the other way round.
- Antivirus programs that intercept mail connections get their own message.
- "Did you mean ...@gmail.com?" now also shows on Log in and Forgot password.
- Password reset has two steps: `POST /api/auth/password-reset/verify` checks
  the code, then `POST /api/auth/reset-password` saves the password. The
  second only works in the same browser, once, within 10 minutes.

### Tests

`npm test`: 63. `npm run test:auth`: 87 checks. Browser: 47 checks at two
screen sizes. Real Gmail delivery could not be tested in the build
environment, because it blocks mail connections.

---

## Round 6

### The rule

An account is created only after the person enters the 6-digit code sent to
their email. Until then there is only a waiting sign-up, which can't log in.

### How it works

1. `POST /api/auth/register` checks the form, hashes the password, saves a
   `PendingRegistration` and emails a code.
2. `POST /api/auth/verification/verify` checks the code and creates the user.

Main files: `controllers/registration.js`, `controllers/passwordReset.js`,
`controllers/auth.js`, `utils/otp.js`, `utils/mailer.js`,
`utils/emailTemplates.js`, `utils/session.js`, `utils/accountSetup.js`,
`models/emailCode.js`.

### Security

- Codes come from `crypto.randomInt`, last 10 minutes, allow 5 tries and work
  once. Only an HMAC-SHA256 hash is stored, keyed with `SESSION_SECRET`, so a
  copy of the database isn't enough to find a code.
- Each try is counted in one atomic step before the code is compared, so many
  guesses at the same moment can't beat the limit.
- A code works only in the browser that asked for it. Otherwise someone could
  sign up with your email and their password, and your code would activate it.
- 60 seconds between codes, at most 5 codes per address per hour (stored in
  the database), plus limits per network address (in memory).
- Unique indexes on `email` and `emailCanonical` stop duplicate accounts, even
  when two requests arrive together.
- Unverified accounts can't log in, and an open session ends on its next
  request. Changing a password ends every session of that account.
- Login and "Forgot password" answer the same way whether or not an account
  exists. Sign-up does say that an email is taken, because the person needs to
  know.
- The session cookie is HttpOnly and SameSite=Lax, and Secure when
  `FRONTEND_ORIGIN` starts with https.

Transactions: an account, its verified status, role and preferences are one
MongoDB document, and one document is saved completely or not at all. So no
transaction is needed (and a normal local MongoDB doesn't support them).

### Existing accounts

`utils/accountSetup.js` runs at every start. It never deletes an account.

- Accounts that never verified their email get a code the next time they log
  in with the right password. Their progress stays.
- Accounts that only used Google have no password. The start-up log counts
  them. They set a password with "Forgot password".
- It replaces the old `emailCanonical_1` index with a unique one and drops
  `googleId_1`. If one mailbox already has two accounts, it says so and leaves
  the index out. The old `googleId` values stay in the database, unused.

### Setting up email (required)

Gmail, free:

1. Use a Gmail account for the project. Turn on 2-Step Verification at
   myaccount.google.com/security.
2. Open myaccount.google.com/apppasswords, name it "PrepAI" and copy the
   16-character password.
3. In `.env`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=yourproject@gmail.com
   SMTP_PASSWORD=the16characters
   ```
4. `npm run check -- you@gmail.com` sends you a sample email.

Brevo also works: `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, plus
`SMTP_USER`, `SMTP_PASSWORD` and `EMAIL_FROM` from your Brevo account.

`SESSION_SECRET` must be 32 or more random characters. Changing it logs
everyone out once and cancels codes that are waiting; nothing else is lost.

### Removed

`utils/googleAuth.js`, its routes and callback, the Google button and icon,
`passport-google-oauth20`, the `GOOGLE_*` settings, the `googleId` and
`avatarUrl` fields, the "verify your email" banner and link, and
`REQUIRE_EMAIL_VERIFICATION` (verification is now always required).

### Tests

- `npm test`: 59 fast tests (63 since round 7).
- `npm run test:auth`: 77 checks (87 since round 7) of the whole workflow. It starts a second
  backend with a temporary database on your MongoDB and a local mail catcher,
  then deletes that database. Your real data isn't touched.
- In the build environment there was no real MongoDB and no mail account. The
  77 checks and 42 browser checks (at 4 screen sizes) ran against a small
  stand-in for MongoDB and a local mail server.

### Before you deploy

- Use HTTPS and set `FRONTEND_ORIGIN` to the real address.
- Gmail allows about 500 emails a day. For more, use a mail service with your
  own domain.
- The per-network limits are in memory. With several servers, use a shared
  store.

---

## Round 5

### AI failures now say why

- `utils/aiErrors.js` handles every Gemini call. When Google is busy it
  retries, then tries a second model (`GEMINI_FALLBACK_MODEL`, default
  `gemini-3.1-flash-lite`). It also tries the second model when the first is
  over its limit or missing.
- Failures are sorted into clear reasons (key rejected, key or project
  blocked, limit reached, busy, offline...). The learner sees the reason and
  the backend window prints Google's own message. Keys are always hidden.
- Before this, the server answered "Something went wrong" and printed nothing.
- Quizzes ask Gemini for a strict format and ask once more if the answer has
  too few questions.

### `npm run check`

Run it in the project root. It sends one small real request to MongoDB, Gemini
and the code-execution service, and prints OK or FAIL with the fix.

### Code execution

- OnlineCompiler.io works as a Judge0-compatible provider: set
  `JUDGE0_URL=https://api.onlinecompiler.io/api/judge0` and put its key in
  `JUDGE0_AUTH_TOKEN`. Not yet confirmed with a real key.
- Servers that switch Judge0's "wait" option off are now supported.

### Design

- Playfair Display (self-hosted) replaces Cormorant Garamond everywhere.
  JetBrains Mono is still used for code. The size correction Cormorant needed
  is gone. Browsers ignored it on buttons, which is why "Project Team" was
  smaller than the links around it.
- Page content no longer shows above the header when you scroll.
- Large chrome headings no longer cut off the bottom of letters like "g".

### Packages

- Added `@fontsource-variable/playfair-display`, removed
  `@fontsource-variable/cormorant-garamond`.
- Both `package-lock.json` files include the `npm audit fix` updates
  (0 known vulnerabilities on 25 December 2026).

---

## Round 4

### 1. Vertical sidebar (replaces the top navigation)

- `components/layout/Sidebar.jsx`: fixed glass sidebar with the PrepAI logo,
  sections **Main** (Home, Dashboard, Explore), **Learning Modules**
  (Aptitude, Coding, Interviews), **Other** (About, Project Team) and, at the
  bottom, Profile, Settings and Log out (Log in / Create account for guests).
- Collapse/expand button (remembered per browser). Collapsed = icon rail with
  tooltips. The current page gets a glass highlight and a chrome bar.
- Phones and small tablets (below 900px): the same sidebar slides out from a
  menu button.
- `components/layout/AppHeader.jsx`: minimal header with breadcrumbs, search,
  notifications and the account menu. No module links.
- `components/layout/navConfig.js`: one identity per module (icon, name,
  description) used by the sidebar, page headers, search and settings.
- `components/layout/TopNav.jsx` was removed.

### 2. Sign-in: Google and email

- **Continue with Google** uses Google's official OAuth 2.0 flow through the
  existing Passport sessions (`utils/googleAuth.js`, `passport-google-oauth20`).
  The client secret stays on the server. CSRF state and PKCE are on.
  - New Google user: account created with a verified email.
  - Same mailbox already registered: the Google login is linked, no duplicate.
    If that older account had never verified its email, its password is
    removed for security (someone could have registered your Gmail before
    you); the app says so after sign-in.
  - Google accounts whose email Google hasn't verified are refused.
- **Continue with email** (`features/auth/components/AuthFields.jsx`):
  - Live format check, "Did you mean ...@gmail.com?" for common typos, and a
    "Gmail address" badge. It never claims a Gmail mailbox exists.
  - Checks whether an account exists (`POST /api/auth/check-email`) and offers
    Log in / Create account / Continue with Google accordingly.
  - Gmail dots and +labels are the same mailbox, so `john.doe@gmail.com` and
    `johndoe+x@gmail.com` can't create two accounts. Emails are matched
    case-insensitively.
- **Email verification**: after registering, a link is emailed (token stored
  only as a hash, valid 24 hours). Unverified users see a banner with a resend
  button. `/verify-email` confirms the link. With
  `REQUIRE_EMAIL_VERIFICATION=true`, practice sessions need a verified email.
- Rate limits on login, registration, email checks and verification.

### 3. Dropdowns and saved preferences

- `components/ui/GlassSelect.jsx`: glass dropdown built on MUI Select
  (keyboard: arrows, type-ahead, Enter, Esc; works on touch). Icons, option
  descriptions, grouped options and a check mark on the selected one.
- Every option list comes from the server (`GET /api/options`,
  `utils/practiceOptions.js`), so the UI and the validation always match.
- **Aptitude**: topic (grouped Quantitative / Logical / Verbal), difficulty,
  5-20 questions, question type, practice or test mode, time limit.
  Practice mode checks each answer right away (then locks it); a timer
  submits the quiz automatically when time runs out.
- **Coding**: language, topic, difficulty, number of questions, time limit,
  problem category, practice or assessment mode. Assessment mode hides the
  hint and solution until you submit or time runs out, and the server stops
  accepting runs after the time limit.
- **Interviews**: technical subject or HR focus, difficulty / experience,
  target role, company preference, duration and practice / mock mode.
  Practice shows key points (technical) or a sample answer (HR); mock is
  timed and submits automatically, scoring unanswered questions as such.
- **Settings** (`/settings`): preferred language, difficulty, default mode,
  time limit, question counts, interview duration, preferred modules (shown
  first on the dashboard), hints on/off and Reduce motion. Saved to the
  account (`PUT /api/preferences`), so they follow the user to any device.

### 4. Coding questions

- Gemini now returns a strict JSON schema per problem: title, difficulty,
  description, input/output format, constraints, sample input/output,
  explanation, 6 test cases, a solution in the chosen language and an
  approach. Problems missing any part are dropped. Titles the learner already
  has are sent to the AI as "don't repeat", and duplicates are removed.
- Offline **question bank** (`data/codingQuestionBank.js`): 43 problems across
  all 10 topics, 305 test cases. Every expected output was produced by running
  a reference solution, and every sample was checked against it
  (`scripts/question-bank/` rebuilds it). Used when Gemini isn't configured or
  fails, and to top up a set; the app says when this happens.
- Optional `VERIFY_AI_TESTS=true`: re-runs the AI's Python reference solution
  in the sandbox and keeps only verified expected outputs.

### 5. Code editor and execution

- CodeMirror 6 editor (`features/coding/editor/`): pure-black background,
  line numbers, auto-indent, bracket matching, auto-closing brackets, search,
  undo. JetBrains Mono for code only. Syntax colours: purple keywords, blue
  functions, white variables, green strings, orange numbers, grey italic
  comments, yellow types, light-grey operators and pink built-ins (per
  language). Python, C, C++, Java, JavaScript, each with a starter program.
  Chosen over Monaco because it bundles locally (works offline at a demo),
  works on phones and is much smaller.
- Run (custom input), Submit (every test incl. hidden), Clear, Reset,
  language switch, Input / Output / Errors / Tests panels, a status chip,
  sample tests, saved drafts per problem and language, notes, hint and
  solution.
- **Execution is real and sandboxed** (`utils/codeRunner.js`): code is sent to
  a Judge0 server, never run on the PrepAI server. Set `JUDGE0_URL` (see
  below). Without it, Run is disabled and Submit saves the code, saying it
  wasn't judged.

### 6. Module identity

- `components/ui/ModuleHeader.jsx` opens every module page: a chrome icon
  tile, the module name, a short description, key facts and the module's
  actions. Icons: brain (Aptitude), code brackets (Coding), speaking person
  (Interviews), chip (Technical), people (HR), dashboard, compass (Explore),
  user circle (Profile), gear (Settings). All from the MUI icon set already in
  the project; no emoji or Unicode symbols.
- The Interviews page now links to the HR interview (it was only reachable by
  URL before).

### 7. Typography

- Cormorant Garamond (self-hosted) for all interface text; JetBrains Mono only
  for code, test input/output and constraints.
- Cormorant has very short lowercase letters, so `font-size-adjust` enlarges
  them evenly (layout sizes unchanged): 50% x-height for text, 44% for big
  headings. Default weights are one step heavier.

### Setting up the optional services

**Google sign-in**
1. Go to console.cloud.google.com, create a project, then "APIs & Services".
2. OAuth consent screen: External, add your app name and email; while in
   "Testing", add your team's Gmail addresses as test users.
3. Credentials > Create credentials > OAuth client ID > Web application.
   Authorised redirect URI: `http://localhost:5173/api/auth/google/callback`
   (add your real domain's `/api/auth/google/callback` when you deploy).
4. Put the client ID and secret in `.env` (`GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`) and restart the backend.

**Verification emails (Gmail)**
1. On the sending Gmail account, turn on 2-Step Verification.
2. myaccount.google.com > Security > App passwords > create one.
3. In `.env`: `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`,
   `SMTP_PASS` (the 16-character app password), `MAIL_FROM`.

**Code execution (Judge0)**
- Easiest: OnlineCompiler.io (see Round 5).
- RapidAPI: search "Judge0 CE" and check the price first; the free plan may no
  longer exist. Copy the key. In `.env`:
  `JUDGE0_URL=https://judge0-ce.p.rapidapi.com` and `JUDGE0_RAPIDAPI_KEY`.
  Each Run uses one submission; each Submit sends one batch (plus a few
  status checks).
- Unlimited: run your own Judge0 server (Docker on Linux) and set
  `JUDGE0_URL=http://localhost:2358`.
- PrepAI picks the newest Python, GCC, Java and Node.js versions the server
  offers. Java code must use `public class Main`.

### New dependencies

- Backend: `passport-google-oauth20`, `nodemailer`.
- Frontend: `codemirror`, `@codemirror/*` (state, view, commands, language,
  autocomplete, search, lang-python, lang-cpp, lang-java, lang-javascript),
  `@lezer/highlight`, `@fontsource-variable/cormorant-garamond`,
  `@fontsource-variable/jetbrains-mono`. Removed:
  `@fontsource-variable/manrope`.

### Tested, and what wasn't

- Backend: 53 tests (`npm test`), including email rules, Google account
  linking, verification links, preferences, Judge0 client (with a fake Judge0
  server), the question bank and AI-output validation.
- The whole coding pipeline was tested end to end with real compilers for all
  five languages: correct solutions accepted; wrong answers, crashes and
  compile errors detected; hidden tests kept hidden; starter programs compile.
- 72 browser interaction checks and a contrast / colour / overflow sweep of
  25 page states at phone, tablet and desktop widths (all pass).
- **Not tested against the real services**, because they need your accounts:
  Google's sign-in page, sending real email, RapidAPI's Judge0 and Gemini.
  The code follows their documented APIs, and each was tested against a
  stand-in. Try each one once after adding the keys.
- No MongoDB was available in the build environment, so database code was
  tested with in-memory stand-ins. Do one full run (register, log in, a quiz,
  a coding problem, an interview) on your machine before the presentation.

### Known limits

- The free RapidAPI plan allows 50 runs a day; heavy demos need a paid plan or
  your own Judge0 server.
- Without Gemini, quizzes, interviews and the study plan can't be generated
  (same as before); only coding problems have an offline fallback.
- The rate limiter is in-memory, which is fine for one server process.
- Some older pages still use MUI "shorthand" props that MUI v9 ignores (see
  the end of this file for the one-line fix).

---

## Round 3: black and liquid chrome

(Superseded in round 4: the top navigation became the sidebar, and the
font is now Cormorant Garamond instead of Manrope.)

### What it looks like now

- **Colors.** Pure black background (`#050505`), see-through glass, silver
  and chrome highlights. Blue and purple are gone. The only accent left is a
  faint cool silver (`#A6B9D8`). Green, amber and red stay, but softened,
  because they carry meaning: done, warning, error.
- **Headings.** Large, light-weight chrome text, like the big "404" in the
  reference.
- **Glass.** More transparent than before, as asked. The base surface is 3%
  white (the brief said 4.5%), and the dark glass in the footer, menus and
  drawer is 28% black with a 24px blur. All of it can be tuned in one place:
  the `--lg-*` variables at the top of `src/styles/liquid-glass.css`.
- **Font.** Manrope, a variable font served from the app itself (it replaces
  Plus Jakarta Sans).

### Layout

- `components/layout/TopNav.jsx` replaces the old sidebar and top bar
  (`Sidebar.jsx` and `TopBar.jsx` are deleted).
  - **Large screens (1200px and up):** the glass top bar shows Home,
    Dashboard, Aptitude, Coding, Interviews, Explore, About and Project Team,
    plus search, notifications and the account avatar.
  - **Smaller screens:** a menu button opens a glass drawer.
  - **Project Team:** opens the same Project Team popup as before.
- `components/layout/SiteFooter.jsx` is a new footer in the reference style.
  - It is one dark glass container with the "Your placement journey starts
    today" call-to-action.
  - A chrome sculpture sits behind its corner.
  - It has link columns and the college line.
  - The call-to-action part shows on Home, About, Explore and the 404 page.
- `components/layout/Breadcrumbs.jsx` shows breadcrumbs only on app pages
  (Dashboard, Aptitude and so on).
- `hooks/useReveal.js` fades sections in as they scroll into view.

### Pages

- **Home** (`features/dashboard/pages/Home.jsx`) is rebuilt.
  - The college panel comes first.
  - Then the "Prepare. Practice. Succeed." chrome heading, with a glass card
    overlapping it (the same layering as the reference's "404").
  - The 3D chrome sculpture sits behind the card's corner.
  - Below that are 6 feature cards, each with its own small illustration.
- **404** (`features/dashboard/pages/NotFound.jsx`) is a new page that
  replicates the reference: huge chrome "404", an overlapping glass card, and
  a "Back to homepage" button. Any unknown URL shows it.
- **Every other page** is restyled with the same system, without logic
  changes.

### The 3D chrome sculpture

`components/three/LiquidChrome.jsx` uses Three.js. It is a polished-metal
knot whose surface slowly ripples. It reflects bright light strips, which
gives the dark-mirror-with-streaks look of the reference.

Its performance and safety behavior:

- **Loading:** it loads only when a page needs it, as a separate file
  (about 134 KB gzipped), so it doesn't slow the first page load.
- **When it draws:**
  - It draws only while it is on screen, and pauses when the browser tab is
    hidden.
  - It has adaptive quality. On a slow computer it first lowers its
    resolution, then drops to about 30 fps. Fast computers keep full quality.
- **Reduced motion:** with "reduce motion" switched on in the operating
  system, it shows one still image.
- **No WebGL:** if the browser has no WebGL, it shows nothing and the layout
  still works.
- **Cleanup:** everything is released when you leave the page.

### The classes

| Class | Used for |
|---|---|
| `liquid-glass` | Base glass; every glass element has it |
| `liquid-glass-dark` | Darker, more see-through glass: footer, menus, drawer |
| `liquid-glass-light` | Light tile without blur, inside other glass |
| `liquid-glass-strong` | Heavier blur for floating surfaces |
| `liquid-glass-card` | Card surface: feature cards, list items |
| `liquid-glass-panel` | Large section container: page heroes, forms |
| `liquid-glass-nav` | The top navigation bar |
| `liquid-glass-hover` | Hover lift, light sweep, brighter rim |
| `liquid-glass-border` | Glossy top-lit rim on any element: chips, icon tiles, tags |
| `liquid-glass-active` | Selected state, such as the active nav link |
| `liquid-glass-button` | Primary metallic pill button |
| `liquid-glass-button-secondary` | Ghost glass pill button |
| `liquid-glass-icon` / `liquid-glass-input` | Icon tiles / inputs |
| `liquid-reflection` | Slow light sweep across a surface |
| `liquid-glow` | Soft white light from the top edge |
| `liquid-chrome` | Polished chrome surface: icon tiles, small metal parts |
| `liquid-chrome-text` | Chrome gradient text for big headings |
| `liquid-bg` | The black page background with faint moving light |

Example:

```jsx
<Box className="liquid-glass liquid-glass-card liquid-glass-hover" sx={{ p: 3, borderRadius: "20px" }}>
  ...
</Box>
```

How the classes behave:

- They never set size, padding or border-radius, so components keep their
  shape.
- Glass inside glass automatically becomes the light, blur-free version.
- MUI buttons, text fields, menus, popovers, dialogs and tooltips are styled
  automatically.

Round 2 class names were renamed in the code like this:

| Round 2 class | Round 3 class |
|---|---|
| `liquid-hero` | `liquid-glass liquid-glass-panel liquid-glow` |
| `liquid-orb` | `liquid-chrome` |
| `liquid-glass-interactive` | `liquid-glass-hover` |
| `liquid-glass-subtle` | `liquid-glass liquid-glass-light` |
| `liquid-glass-glow` | `liquid-glow` |
| `liquid-glass-accent` | `liquid-reflection` |
| `liquid-glass-bar` | `liquid-glass-nav` |

### Checks that were run

- **Contrast:** every page state (17 in total, logged in and logged out) was
  tested at phone (390px), tablet (1024px) and desktop (1440px) width. Text
  contrast was measured from real pixels, and 0 texts fell below WCAG AA.
  - One deliberate change from the brief: muted text is `#8A8A93` instead of
    `#707078`, because `#707078` fails that check on black.
- **Layout and color:** no sideways scrolling at any width, and no blue or
  purple elements were found.
- **Interactions:** 30 checks pass, including filters, sorting, study plan,
  search, Project Team, account menu, logout, protected pages and 404.
- **Accessibility modes:**
  - With reduced motion, the sculpture shows a still image and all animation
    stops.
  - With reduced transparency, the glass becomes solid.
- **Code health:** the production build passes, and the backend tests pass
  19/19.

### Small clean-ups done in round 3

- Removed 3 unused imports that made lint fail: `About.jsx`, `techSetup.jsx`,
  and `HRInterview.jsx`.

### Not changed on purpose

- No new features were added. The brief said "no broken functionality" and
  "no unnecessary dependencies", so this round is visual only.
- One lint error was already there and is left as it is:
  `HRInterview.jsx` sets state inside an effect. Rewriting it could change
  how the interview flows, so it should be done separately and tested on its
  own.

---

## Round 2: Liquid Glass design system

All glass styling was put in one file, `prepAi-react/src/styles/liquid-glass.css`
(imported by `src/index.css`), with the colors, blur, borders and shadows as
`--lg-*` variables. Round 3 kept this structure and changed the look. See the
class table above for the current names.

Also fixed in round 2:

- "Go to dashboard" on Home had unreadable text. A theme override forced
  every primary button blue; it was removed.
- Pages stopped painting their own background, so the glass shows the page
  background everywhere.

---

## Round 1: dark layout and dashboard

Note: round 3 replaced the sidebar and top bar from this round with the top
navigation bar described above.

### Frontend (`prepAi-react/src`)

- `components/layout/SearchDialog.jsx`: page search, which also opens with
  Ctrl + K.
- `components/layout/NotificationsMenu.jsx`: built from your real saved
  activity.
- `components/layout/navConfig.js`: all menu links in one place.
- `components/ProjectTeam.jsx` + `data/projectTeam.js`: the Project Team
  panel. Edit names and USNs in `data/projectTeam.js` only.
- `components/Navbar.jsx` was removed; everything it did now lives in the
  layout.
- Dashboard (`features/dashboard`):
  - `pages/Dashboard.jsx` was redesigned.
  - New `components/`: ActivityCard, StudyPlanCard (the AI study plan),
    TodayNoteWidget, ModuleProgressWidget, ActivityChartWidget, FilterPill.
  - New hooks: `useDashboardData.js` and `useStudyPlan.js`.
  - New utils: `activity.js` and `report.js`.
- Small logic fix in `features/auth/context/AuthContext.jsx` and `App.jsx`:
  logging out from a protected page now goes to Home. Before, a timing issue
  could leave you on the Login page.

### Backend

- `controllers/dashboard.js`: `/api/dashboard` now also returns an
  `activity` field (sessions per month and per day) for the chart. Nothing
  existing was removed or renamed.
- `utils/activityStats.js` holds the counting logic.
- `tests/activityStats.test.js` adds 4 new tests. Run `npm test`; 19/19 pass.

### Browser-only features (no backend needed)

- **Today note:** saved in the browser (localStorage), per user. It does
  not sync between devices.
- **Get the report:** downloads a CSV built from your real dashboard data.

## Known issue from before the redesign

MUI v9 removed "shorthand" style props such as `<Typography fontWeight={800}>`
or `<Stack alignItems="center">`. Some older pages still use them, so those
styles are ignored and the browser console shows warnings. The official fix
is MUI's codemod (run it, then check that the pages look right):

```bash
cd prepAi-react
npx @mui/codemod@latest v9.0.0/system-props src
```

All code written in this redesign uses the `sx` prop and is not affected.
