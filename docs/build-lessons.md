# Build lessons — carried over from LCA Studio

Things the LCA Studio build (November 2026, `acarras-1403/LCA-Studio`) had to
discover the hard way. None of them are LCA-specific. Give this file to the
Tool Architect during the interview, or upload it flat to the new repo root
and point CLAUDE.md at it, so the next build starts with them instead of
rediscovering them.

---

## Process

1. **Out of scope means out of scope.** A feature listed in spec Section 12
   cannot be built mid-session, even if you ask for it. LCA Studio's "type
   inventory into forms" request was blocked for that reason. To add it: bump
   the spec version (v1.0 → v1.1), re-run the Project Governor, then build.
   Decide the scope carefully in the interview.
2. **Unanswered approval prompts stall work.** A Supabase migration that
   needs your approval waits until you answer it. Stay nearby for database
   steps, or group them so you approve once.
3. **Specs can collide with the brand.** The spec asked for
   `sheet · row · column · reason`; the brand bans middle dots. It was settled
   with a four-column table. Watch for separators, colours and wording in the
   spec that the brand rules forbid.

## Supabase

4. **Free plan pauses after about a week idle.** Every tool in the same
   project shares this. Open the tool, or restore the project in the dashboard,
   before any demo.
5. **"Always true" advisor warnings are expected on A1 (public) tools.**
   Document them as intentional in `supabase-setup.md`. Do not "fix" them.
6. **Protect read-only seed data in the database, not the UI.** Use an
   `is_example` flag, a SQL helper function in the policies, and test it with
   the anon key directly: updates and deletes must affect zero rows, and
   inserts must fail with `42501`.
7. **Bulk writes through PostgREST: every object needs the same keys.** Mixing
   saved rows (with `id`) and new rows (without) gets the whole request
   rejected. Give every row an id, new ones included.
8. **Reordering rows that have a unique position:** make the unique
   constraint `DEFERRABLE` and save the new order as one bulk upsert (one
   request = one transaction).
9. **Stale reads after a delete:** give the Supabase client a `fetch` wrapper
   with `cache: 'no-store'`.
10. **Co-locating in an existing project:** give each tool its own table
    prefix (`lca_`, then e.g. `xyz_`), list the live tables before every
    migration, and never touch another tool's tables.

## Netlify and environment

11. **Vite env vars are baked in at build time.** Set `VITE_SUPABASE_URL` and
    `VITE_SUPABASE_ANON_KEY` on Netlify before the first deploy. A build
    without them ships a page that only shows the config error.
12. **Deploying from a cloud session:** ask the Netlify MCP `deploy-site` for
    a fresh `--proxy-path` token every time (they expire). Run the printed
    command from the repo root with `NODE_USE_ENV_PROXY=1` and
    `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`. The environment must
    allow `api.netlify.com` and `netlify-mcp.netlify.app`.
13. **SPA deep links need a redirect:** `/* → /index.html 200` in
    `netlify.toml`.
14. **The shadcn CLI can't reach `ui.shadcn.com`** from a cloud session.
    Write the components by hand in `src/components/ui`, same idiom, no
    dependency.

## Front end

15. **Load heavy export libraries on demand** (`exceljs`, `jspdf`) with
    dynamic `import()`. That kept the main bundle near 400 kB.
16. **Hand-rolled SVG charts** gave exact brand control and let the app and
    the PDF share one layout module. Consider this before adding a chart
    library.
17. **i18n: set `document.documentElement.lang` in an effect**, not only on
    toggle, or a remembered language won't apply after a reload.
18. **Country names:** `Intl.DisplayNames` over a fixed ISO list follows the
    active language without a translation table.
19. **Fonts in PDFs:** Source Sans 3 / Source Serif 4 only have superscripts
    1–3. Scientific notation needs the rest synthesised when subsetting
    (`scripts/build-pdf-fonts.py` in the LCA Studio repo).

## Excel templates (if the next tool uses them)

20. **Freeze the template layout and stamp it with a version string**
    (`LCA_STUDIO_TEMPLATE_V1`). Hidden, locked cells carry the ids the upload
    needs to match the right record.
21. **Formula cells have no cached value until Excel opens the file.** The
    parser must accept a blank formula cell and recompute it, not reject it.
22. **Validate the whole upload before saving anything.** Reject the file if
    any row is bad, and list every error.
