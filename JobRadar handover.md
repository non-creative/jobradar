# JobRadar — handover

**What it is:** a job search PWA that reads vacancies straight from employers' hiring pages, shows who can sponsor a visa, and tailors a resume and letter to each job. Since 29 Dec 2026 it also holds the **resume builder** (`resume/`).

Live (once published): **https://nikhilkunnath.online/jobradar/** and **/jobradar/resume/** · Source: this folder (git repo, GitHub `non-creative/jobradar`) · Hosted on GitHub Pages through the workflow `.github/workflows/jobradar.yml`, which also reads the employers every two hours during the day.

**This repository is public.** Never put resumes, keys or personal notes in this folder.

## Publish
```
bash ~/Downloads/Projects/JobRadar/publish.sh
```
It uploads only this folder, continues from what is online, and starts the scheduled job. It needs `gh`, signed in. Raise `VERSION` in `sw.js` with every release (now `jobradar-6`).

## Rules
- No outdated vacancies. Tailor the resume to every job by its keywords.
- Never add a fact, number or skill the user didn't give. `JR.invented()` in `core.js` checks AI text for that; keep it in every AI path.
- Text must not read as AI-written (`JR.writingCheck()`), but never promise that a detector or every hiring system will agree.
- Flat, minimal, readable. All top-bar icons the same size. Themes: Auto, Light, Dark, Black.

## Files
See the table in `README.md`. For the resume builder:

| File | What it does |
|---|---|
| `resume/app.js` | Screens and storage |
| `resume/engine.js` | Import, Word and PDF files, read-back test, writing coach. Runs in node too |
| `resume/keywords.js` | 40 job families, search in the EU occupations, keywords out of job ads |
| `resume/roles.json` | 3,007 occupations with skills (ESCO 1.1.1, shortened) |
| `resume/tips.js` | Expert advice, each with its source |

## How the parts connect
- Storage is the IndexedDB database `jobradar`, store `kv`. The builder keeps its resumes under `builder`, reads `cfg` (theme, Gemini key), and writes finished ones to `resumes`. A JobRadar backup includes all of it.
- **Send to JobRadar** opens `../?resumes=<id>`; JobRadar opens the builder with `resume/?id=<id>`.
- `core.js` is shared: the Word export takes an optional third argument that only the builder uses.
- The scheduled job writes `data/ads-NL.json`, `ads-UK.json` and `ads-DE.json`: which keywords open roles ask for. If that step fails, the rest of the job goes on.
- There is also a private page of the builder on claude.ai, called "Resume builder". It is the same code with its own storage, and it does not sync with JobRadar: move a resume over with the Word file, or with Save backup and Restore in the builder.

## Version: builder 1.0, 29 Dec 2026
Tested with invented resumes in Chrome at phone size, with a simulated Gemini and GitHub. **Not tested yet:** a real iPhone, real Gemini answers in the builder, and the keywords from real vacancies (they appear after the first scheduled run).
