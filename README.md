# JobRadar

Finds open jobs at employers who can sponsor a visa in the Netherlands, the UK and Germany, and prepares an application for each one.

## Put it online, or update it

```
bash publish.sh
```

It only uploads this folder, switches on GitHub Pages, starts the job and prints the address. It needs `gh`, signed in.

## Alerts on your phone

1. Open JobRadar on the phone and add it to the Home Screen.
2. In JobRadar: You, Alerts, allow them, copy the code.
3. Save the code as a secret and run the job once.

```
gh secret set JOBRADAR_ALERTS
gh workflow run jobradar.yml
```

The code holds your device's address and your search. Keep it in the secret, never in a file.

## What is where

| File | What it does |
| --- | --- |
| `index.html` | Page and styles |
| `app.js` | Screens, storage, reading employers, Gemini calls |
| `core.js` | Hiring systems, freshness rules, matching, tailoring, writing check, Word export |
| `visa.js` | Visa amounts, sponsor names, visa wording, pay check, form answers, messages |
| `boards.js` | The employers that are read |
| `data/` | The official Dutch and UK sponsor lists |
| `sw.js` | Offline use and notifications. Raise `VERSION` after a change |
| `tools/update.js` | The job on GitHub: refreshes the lists, reads the employers, publishes the app, sends alerts |
| `.github/workflows/jobradar.yml` | When that job runs |
| `publish.sh` | Puts the app online or updates it |
| `resume/` | The resume builder: `engine.js` makes and tests the files, `keywords.js` knows the job families, `roles.json` is the EU occupation list, `tips.js` holds the advice with sources |
| `lib/` | PDF.js for importing a PDF resume, and the notices |

## Resume builder

In JobRadar: You, Resume, Build it step by step. Or open `/jobradar/resume/`. It keeps its resumes in the same storage as JobRadar, so Send to JobRadar works at once and a JobRadar backup includes them. The scheduled job writes `data/ads-NL.json`, `ads-UK.json` and `ads-DE.json` with the keywords that open roles ask for.

Occupations and skills: ESCO v1.1.1, European Commission, in the CSV edition of the Tabiya Open Dataset, shortened.

## Good to know

- Your resume, keys and applications stay in the browser. Nothing personal belongs in this folder, so the repository can be public.
- Visa amounts are at the top of `visa.js`. They change every January, the UK ones usually in April.
- GitHub pauses the scheduled job after 60 days without a change to the repository. Open Actions and enable it again. Until then the app keeps working and reads part of the employers itself.

Run it on your computer: `python3 -m http.server 8080`, then open http://localhost:8080
