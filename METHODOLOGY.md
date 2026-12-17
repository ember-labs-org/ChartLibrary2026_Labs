# Methodology: Ember’s 2026 chart library

## What the tool shows

Every chart published as a Flourish embed in an Ember report in 2026, searchable by any text in the chart or its report (title, subtitle, source line, report title and tags), filterable by Ember's focus-area topics, and with a link to the open Ember dataset or data tool wherever a chart's source line names one. It is for journalists, analysts and data visualisation practitioners who want to find Ember's evidence quickly, take a chart away as an image or embed, and get to the data behind it.

## Data sources

| Dataset | Source (with link) | Licence | Last updated | How it is used |
| :-- | :-- | :-- | :-- | :-- |
| `data/reports.csv` | Ember website (WordPress) export of every report in Latest insights: title, date, link, topic and region tags, Flourish chart IDs | Ember, CC-BY-4.0 | 2026-12-04 | Gives each chart its publication date, report and tags |
| `data/charts.csv` | Ember website export of every Flourish chart in those reports: title, subtitle, source line, chart type, parent report | Ember, CC-BY-4.0 | 2026-12-04 | The library's records |
| Flourish thumbnails and embeds | public.flourish.studio | Ember's own charts | live | Card fallback thumbnails and the live chart in the chart view |

Every dataset must have a licence that allows Ember to use and republish it.

## How the data is processed

All in [`scripts/build.py`](scripts/build.py):

1. Join each chart to its report by the report link (and chart ID list), and date it by the earliest report it appears in.
2. Keep charts whose report was published in 2026.
3. Match Ember dataset names in each chart's source line (yearly and monthly electricity data, the Electricity Data Explorer, the EV sales, capacity, price, methane, target and China export datasets) to the dataset's page on ember-energy.org.
4. Label untitled charts by kind and report ("Infographic: …", "Table: …").
5. Embed the result in `index.html` and write `data.json`.

[`scripts/render-images.mjs`](scripts/render-images.mjs) then screenshots each chart's Flourish embed at 900px wide, 2x density, for thumbnails and downloads.

## Assumptions and limitations

- The library holds charts published as Flourish embeds in reports (Latest insights). Charts in news items, and charts published only as images, are not included.
- Search, topic filters and data links are matched automatically from the text, so they can miss or mislabel a chart. Topics are the report's tags, so every chart in a report shares them.
- Each chart's data and sources are as published in its report; many charts use data from other organisations, named in the source line. The "Ember data source" link appears only where the source line names an Ember dataset.
- Downloaded images are snapshots taken when the workflow last rendered them; a chart edited in Flourish afterwards shows the new version in the chart view but the old one in the image until a full re-render.

## Disclosure of AI use

> Front-end, build script and image renderer written with AI (Claude), with human direction, review and testing throughout. Dataset matching rules written with AI and checked by hand against the charts. Chart content is Ember's published work and was not produced or altered by this tool.

As per Ember's AI use policy, responsibility for the quality and accuracy of the output lies with the author.

## Contact

Lauren Orso (Visual Storytelling, Ember)
