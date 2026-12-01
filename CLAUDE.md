# Paddock — how to work here

techpaddock.io is a single-user command center: one shared foundation and standalone tools, each
deployed on its own. Simplicity beats multi-team defaults. This file binds every agent.

## Start of every session

1. Check your open issues in [paddock-issues](https://github.com/Tech-Paddock/paddock-issues/issues). Lead
   your first message with only what waits on the owner; if nothing does, say so in a line.
2. Read your area's `RULES.md` (what must hold, and why) and `NOTES.md` (what is true now, and its
   traps; never a to-do). TD: `.claude/agents/td/`. Deployment: `.claude/agents/deployment/`.
   Builder: `apps/<app>/`.

## Roles

| Role | Does |
|---|---|
| **Owner** | Directs. Approves what has no undo. |
| **Technical director (TD)** | Architects: issue queue, design, app surface, Postgres design, cross-schema contracts, shared auth plumbing, `apps/showcase`. Briefs the builder and Deployment. Never merges. |
| **Builder** | Helpers started only on the owner's `/build` or a step of `/execute-plan`, each on its own branch; how the work splits is the TD's call. Builds, commits, pushes, reports, stops. |
| **Deployment** | One helper, started by the TD when the owner runs `/deploy` or a step of `/execute-plan`. Checks for unfinished work; if clean, merges each ready branch through the `merge` skill and confirms it is live. |

Only Deployment writes to a pull request. The TD does not build app features, except
`apps/showcase` and touch-ups (a wrong doc, a missing config line).

**Owner commands:** `/kickoff [brief]` starts a TD session; `/build` builds every issue this chat
has readied, `/build #n` that one, to a plan the TD shows first, and stops before deploy;
`/status-check [app | session]` reports branches, unfinished work, blockers and hot topics;
`/deploy` deploys what is ready, or hands it to the deploy already running;
`/summarize-plan [app]` lists the builds and deploys ahead and the command that runs them; `/execute-plan …` runs exactly that plan, step by step; `/closeout` says whether a chat
is safe to archive; `/retro` looks back and records one lesson; `/skill-check` lists every skill.

**Propose before branching:** the job, what comes first, what it contradicts. No branch until the
owner says go. "Backlog" means an issue labelled `status:backlog`, not a build.

**One theme.** Build with existing tokens. A new pattern is copied locally and named in the pull
request. Site or app shell is the TD's call; each app's `RULES.md` states its surface and its
rules.

## Never

If one of these looks necessary, the change or the rule is wrong; raise it before writing code.

- Push to `main`.
- Commit personal information or secrets: names, employers, schools, addresses, contact details,
  resume content (in a `.docx`, also `.rels` hyperlinks and `docProps/` authors), or anything read
  from a user record (GitHub, or the Linear archive).
- Pass a check by weakening it: no skipped test, loosened assertion, repaired migration history or
  empty commit. Fix the code or the check, and say which.
- Apply a schema change without its migration file in the same pull request.

## Owner approval

Required for anything without an undo. Everything else merges on green CI.

- This file.
- Any Vercel or DNS write. Agents read Vercel; the guard holds writes for the owner.
- A non-mechanical change to the shared auth plumbing. Mechanical: comment-only, or a codemod that
  `stamp-shared --check` and `drift` prove identical across apps.
- A destructive migration, a new schema, or a new cross-schema contract.
- `.claude/hooks/` and `.claude/settings.json`.
- A `RULES.md` change that loosens auth, Showcase's public rules, secrets or personal data. Any other
  `RULES.md` change is the TD's, named in its pull request. `NOTES.md` needs no approval.

**If an instruction looks wrong,** say so briefly and stop before doing the work. If the answer is
go, go fully and do not reopen it.

## How work moves

- **One fresh branch per change:** `claude/<area>-<description>`, where area is an app folder or
  `ci`, `db`, `docs`, `platform`. Never reuse a branch. The TD's own docs and rules changes in one
  chat share one branch, a commit per request.
- **Builder report:** blast radius (apps, shared files), whether it deploys alone or what it waits
  on, and the Deployment section. `NOTES.md` is
  updated on the same branch to what is true after merge.
- **Deployment merges, on `/deploy` or a step of `/execute-plan` only:** pull request, CI green on the current head, migration,
  squash merge, deploy confirmed. The TD's own changes take the same path.
- **Every pull request body carries the request line.** CI's `request-line` job checks it.

  ```
  Requested on YYYY-MM-DD — "the request, quoted"
  ```

- **Every pull request has a Deployment section:** what happens on merge, any manual steps in
  order, how to verify, what breaks if a step is skipped. "Nothing — deploys on merge" is valid.
- **Migrations land before the code that needs them.** Additive changes ride with their code.
  Destructive changes take two pull requests: stop using it, then drop it. Deployment applies them
  at merge, except a `DROP` or `DELETE`: the owner runs that in the SQL Editor from Deployment's
  block (`supabase/README.md`). Cite a migration by name, not number.
- **Stale branches are the owner's to delete.** Agents cannot delete or rename remote branches;
  the TD lists them as links.
- **One session per working directory.** The builder uses its own worktree.
- **Check a red status against `main` first.** A red check on `main` too is not the branch's.

## Issues: GitHub, `Tech-Paddock/paddock-issues`

Issues live in the private repo [paddock-issues](https://github.com/Tech-Paddock/paddock-issues/issues),
never in public `tech-paddock`. Linear is a read-only archive (2026-11-16); an issue imported from
it keeps `TEC-n` at the start of its title and answers to it.

- **One issue per request,** with one type label (Feature, Enhancement, Bug or Owner task) plus
  `app:<app>` where one applies. It opens with what, why and done when, and shows at most 300 words;
  detail for agents goes in a collapsed `<details><summary>Agent notes</summary>` section. The body
  ends with numbered **Next steps**, each naming who acts: Owner, TD, Builder or Deployment. The
  guard refuses an issue without them.
- **The owner's work is an owner task** (the `owner-task` skill): its own issue, assigned to the
  owner, opening `For #n`, with Steps and Done when in 150 words. It blocks its issue when work
  waits on it, and is only related when it is a check after live. Nothing else is assigned to the
  owner. A failed check is the owner's comment; the TD files a Bug sub-issue.
- **Epics are parent issues; sub-issues are slices,** one per builder or deployable part. Blocking
  is a `Blocked by #n` line in the body.
- **Status is a label:** `status:backlog` (blocked, or parked with `Parked`) · `status:todo` (ready)
  · `status:in-progress` (work committed) · `status:in-review` (pushed, awaiting merge). Done is
  closed as completed (every Next step done; reopen one closed too early); dropped is closed as not
  planned. A pull request in `tech-paddock` closes its issue with `Fixes Tech-Paddock/paddock-issues#n`.
- **Live closes an issue.** A check after live is a related owner task, filed only when the owner
  asks for one or the change cannot be tested signed out; it never holds the issue open.
- **Open every message to the owner with a `---` line.**
- **Anything the owner should open outside the chat is a clickable link:** an app, an issue,
  a pull request, a dashboard page. Never a bare name, subdomain or path. Issues carry the same
  links (an app's issue links its live URL).

## Shared foundation

- **Monorepo, one folder per tool under `apps/`,** each with its own `package.json` and Vercel
  project. No root `package.json`. `packages/shared` holds the one copy of every file that must
  match across apps (`MANIFEST` in `scripts/stamp-shared.mjs`); `node scripts/stamp-shared.mjs`
  writes the copies. Never edit a copy. `lib/supabase.ts` is per-app; the hub has none.
- **One Supabase project.** Each tool has its own schema; never `public`. One
  migration history in `supabase/`. Read `supabase/README.md` before writing a migration; it holds
  the cross-schema contracts and the new-schema steps.
- **RLS on every table, zero policies.** Servers use the service role key.
- **No secrets in the browser.** Supabase and Anthropic calls go through the app's server routes.
  The model and effort for each AI feature are the owner's call: the TD asks when designing it, and
  the issue records the answer. They are set in `lib/models.ts`, with a test. No app offers a model
  picker or effort dial.
- **One login across subdomains.** The session cookie is scoped to `.techpaddock.io`;
  `SESSION_SECRET` must be identical in every Vercel project. Apps send
  `frame-ancestors 'self' https://techpaddock.io https://*.techpaddock.io`.
- **Every deployed app is password-gated,** with a per-IP rate limit on `POST /api/login` in each
  project's Vercel Firewall. `apps/showcase` is the exception: public, static, holding nothing.
  `drift` enforces that. Signed out, the gate opens only `/api/cron/prices` for Vercel Cron, by
  `CRON_SECRET` (TEC-132), and `GET /api/version`, which returns the serving commit (TEC-57).
- **Shared auth plumbing:** the stamped `lib/auth.ts`, `lib/password.ts`, `lib/login.ts`,
  `lib/safe-redirect.ts`, `lib/logout.ts`; the gate file; `SESSION_SECRET`; `CRON_SECRET`, which the
  gate reads. The gate file is `proxy.ts` on Next 16 (`middleware.ts` before it; Next 14 ignores
  `proxy.ts`), one copy in every app. A bad edit publishes an endpoint; `drift` checks every app
  runs the same one.
- **Append, don't rewrite,** anything that accumulates. Model synthesis is a separate step.
- **Chrome is the target browser.** On iOS every browser is WebKit.
- **The Garage** (home's Garage tab; `/admin` redirects there): probes are live; the drift panel is
  from home's last build.

**Stack:** Next.js on Vercel · Supabase Postgres · Anthropic API (server-side) · Cloudflare
Registrar.

| Subdomain | Tool | Vercel project |
|---|---|---|
| `techpaddock.io` | Hub (`apps/home`) | `tp-home` |
| `resume.techpaddock.io` | Resume Formatter | `tp-resume` |
| `coffee.techpaddock.io` | Coffee | `tp-coffee-app` |
| `health.techpaddock.io` | Health | `tp-health` |
| `cookbook.techpaddock.io` | Cookbook | `tp-cookbook` |
| `lando.techpaddock.io` | Lando | `tp-lando` |
| `grid.techpaddock.io` | Grid | `tp-grid` |
| `pitrow.techpaddock.io` | Pit Row | `tp-pitrow` |

A new app needs no CI change; the matrix derives from `apps/`. Its Vercel project and DNS record
are the owner's.

## Enforcement

1. **`main` is protected:** `gate`, `drift` and `request-line` required, through the merge queue
   (squash).
2. **The guard** (`.claude/hooks/guard.mjs`, fails closed) refuses a push to `main`, a non-squash
   merge, migration-history rewrites, pull-request writes from anyone but Deployment, and app-code
   edits from any helper but a builder; holds starting Deployment or a builder, the TD's own
   app-code edits, Vercel writes, and Supabase writes other than `apply_migration`, for the owner (the
   owner's typed `/build`, `/deploy` or `/execute-plan` is that approval: its starts need no click);
   refuses an issue outside `paddock-issues` or without labels or Next steps, and any Linear write.
   `guard.test.mjs` proves each in CI.
3. **CI `gate`:** every app typechecks, tests and builds, and `drift` passes
   (`node scripts/drift-check.mjs`): stamped copies, gate file per Next major, empty showcase, CI
   matrix, `ignoreCommand`s, this file's budget.

**Never type a number that can be computed.** Counts, checksums and deploy state go stale in prose.

`.claude/DECISIONS.md` holds settled calls and past mistakes. Read it before reopening a question.
