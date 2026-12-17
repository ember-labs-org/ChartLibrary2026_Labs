# Ember’s 2026 chart library

A searchable library of every Flourish chart in Ember's 2026 reports, with the open Ember dataset behind each chart where one is named.

An [Ember Labs](https://ember-labs.org/) prototype. Ember Labs tools are experimental and are not Ember's main data products.

## Owner

| Role | Person |
| :-- | :-- |
| Owner | Lauren Orso |
| Backup | Ardhi |
| Team | Visual Storytelling |

## What's in this repo

| Folder or file | What goes there |
| :-- | :-- |
| `index.html` | The tool itself |
| `data/` | Pre-built data files the tool reads, plus `data/README.md` listing each source and its licence |
| `scripts/` | Any scripts that fetch or process data |
| `analytics.js` | Ember Labs usage tracking (Umami: cookieless, no personal data). Lists the events it records and the page elements it relies on |
| `METHODOLOGY.md` | Sources, method, assumptions and the AI disclosure. Linked from inside the tool |
| `data.json` | The chart data `index.html` embeds, also read by the image renderer |
| `images/` | Chart images rendered by the workflow (not committed) |

## Updating the data

Manually, from the "Wordpress Data Pull - Insights" Google Sheet (not published to the web):

1. Download Sheet5 as CSV and save it as `data/reports.csv`; download Sheet7 as CSV and save it as `data/charts.csv` (File > Download > Comma-separated values, once per tab).
2. Delete the `Google Drive Link` column from `reports.csv` (internal links; the build does not use it). Do not add Sheet8.
3. Run `python3 scripts/build.py` to regenerate `index.html` and `data.json`, then commit and push.

The workflow then renders images for any new charts and redeploys. To re-render every image (for example after charts were edited in Flourish), run the workflow from the Actions tab with "Re-render every chart image" ticked. The only manual corrections live in `OVERRIDES` in `scripts/build.py`.

## Publishing with GitHub Pages

This repo includes a workflow that publishes the tool with GitHub Pages every time you push changes to `main`. Before deploying, it screenshots every chart's Flourish embed (900px wide, 2x) for the card thumbnails and the Download image button; those images live in the Actions cache and are never committed. The first run takes 15 to 25 minutes; later runs render only new charts. GitHub Pages must be turned on for the repo before it works. Check with the Product Manager before turning it on.

To turn on GitHub Pages:

1. In this repo on GitHub, click **Settings**.
2. In the left-hand menu, click **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push a change to `main`, or go to the **Actions** tab, select **Deploy to GitHub Pages** and click **Run workflow**.
5. When the workflow has finished (a green tick in the **Actions** tab), your tool's address appears at the top of the **Pages** settings. It will look like `https://<organisation>.github.io/<repo-name>/`.

If the workflow fails with a Pages error, check that step 3 is done and that the repo's visibility allows GitHub Pages.

## Before you submit to Ember Labs

1. Fill in `METHODOLOGY.md` and `data/README.md`.
2. Check the tool works on a phone and inside the Ember Labs page.
3. Turn on GitHub Pages (see above) and check the published version works.
4. Run the AI policy skill and fix anything marked "must fix".
5. Ask the Product Manager to review.

## Rules worth remembering

- Never put passwords, API keys or tokens in this repo. Store them as GitHub repository secrets.
- Don't collect personal information in the tool.
- Don't make analytical claims (findings or conclusions presented as Ember's view). Publish analysis through Ember's main website instead.
