![PerilMap: shows the climate risks around a home, before the insurance quote arrives](docs/assets/readme-banner.png)

# PerilMap

PerilMap shows how exposed the area around a home is to climate-related perils, before the insurance
quote arrives. Find your postcode, mark your home on the map, and get clear risk bands and
plain-English explanations.

**Try it: [perilmap.vercel.app](https://perilmap.vercel.app)**

**Guidance only.** Results aren't an insurance quote, survey or financial advice. They describe risk
to an area of land, not whether a particular property will flood.

## What it covers

- **Greater London, with England next.** Each region is a plug-in, so the core never hard-codes one.
- **Flooding:** rivers and sea, and surface water, with the distance to the nearest zone in each band
  and the zones drawn on the map.
- **Subsidence:** a London-wide explainer, not a rating for each home. The free national data isn't
  suitable for local use.
- **Heat:** how an area's modelled average summer temperature compares across London, not a risk
  rating.

Groundwater, reservoir and sewer flooding aren't covered yet, and the site says so plainly. The
website's [About the data](https://perilmap.vercel.app/about) and
[Privacy](https://perilmap.vercel.app/privacy) pages explain the limits and what happens to a search.

## How the code is organised

<!-- bezel-diagram:start -->
<!-- Written by Bezel Diagram. Change bezel-diagram.yml instead of this part, or your edits will be lost. -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/diagram-dark.svg">
  <img src="docs/assets/diagram-light.svg" alt="Diagram of how PerilMap fits together. 7 parts of the repo in 4 groups: Data preparation, Risk API, Website and Checks and release. Outside the repo: Official flood and heat data, postcodes.io, OpenFreeMap, Bezel Charts and Someone checking a home. The main path goes from Official flood and heat data to Data builder, then London plug-in, then Risk assessment, then Web API, then PerilMap website, then Someone checking a home.">
</picture>

<details>
<summary><strong>About this diagram</strong></summary>

Shows the climate risks around a London home, before the insurance quote arrives.

**Repo:** [PerilMap](<https://github.com/Moghaddam-Labs/perilmap>)<br>
**Built with:** Python, FastAPI, Next.js, Bezel Charts<br>
**Made by:** Shaz Moghaddam<br>
**Last checked by a person:** 25 December 2026

**In words**

7 parts of the repo in 4 groups: Data preparation, Risk API, Website and Checks and release. Outside the repo: Official flood and heat data, postcodes.io, OpenFreeMap, Bezel Charts and Someone checking a home. The main path goes from Official flood and heat data to Data builder, then London plug-in, then Risk assessment, then Web API, then PerilMap website, then Someone checking a home.

- **Data preparation:** Data builder (code that runs)
- **Risk API:** London plug-in (code that runs), Risk assessment (code that runs), Web API (code that runs)
- **Website:** PerilMap website (something to read)
- **Checks and release:** CI checks (automation), Cloud Run release (code that runs)

**Every arrow, with its proof** (the main path is in bold)

| From | What happens | To | Proof in the code |
|---|---|---|---|
| Official flood and heat data | **gives downloads** | Data builder | [<code>data&#95;test/sources.py</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/data_test/sources.py)<br><code>with pyogrio.open&#95;arrow(</code> |
| Data builder | **builds data files** | London plug-in | [<code>data&#95;test/grid.py</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/data_test/grid.py)<br><code>dataset.write(grid, 1)</code> |
| London plug-in | **gives each risk** | Risk assessment | [<code>perilmap/core/assessment.py</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/perilmap/core/assessment.py)<br><code>results=tuple(assess&#95;peril(peril, location) for peril in region.perils),</code> |
| Risk assessment | **returns all risks** | Web API | [<code>perilmap/api/app.py</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/perilmap/api/app.py)<br><code>return assessment&#95;response(assess(location, request.app.state.registry))</code> |
| Web API | **sends results** | PerilMap website | [<code>web/src/lib/api/client.ts</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/web/src/lib/api/client.ts)<br><code>const result = await postJson(&#34;/v1/assessments&#34;, rounded(spot), signal);</code> |
| PerilMap website | **shows risks** | Someone checking a home | [<code>web/src/components/NearestZonesTable.tsx</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/web/src/components/NearestZonesTable.tsx)<br><code>&#60;td className={zone.metres === null ? styles.none : undefined}&#62;{zone.label}&#60;/td&#62;</code> |
| Someone checking a home | enters a postcode | PerilMap website | [<code>web/src/components/PostcodeSearch.tsx</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/web/src/components/PostcodeSearch.tsx)<br><code>const text = inputRef.current?.value ?? &#34;&#34;;</code> |
| postcodes.io | finds postcodes | Web API | [<code>perilmap/api/postcodes.py</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/perilmap/api/postcodes.py)<br><code>response = self.&#95;client.get(f&#34;/postcodes/{quote(postcode, safe=&#39;&#39;)}&#34;)</code> |
| OpenFreeMap | supplies the map | PerilMap website | [<code>web/src/lib/map.ts</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/web/src/lib/map.ts)<br><code>export const MAP&#95;TILE&#95;ORIGIN = &#34;https&#58;//tiles.openfreemap.org&#34;;</code> |
| Bezel Charts | draws charts | PerilMap website | [<code>web/src/lib/bezel.ts</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/web/src/lib/bezel.ts)<br><code>import(&#34;bezel-charts&#34;)</code> |
| CI checks | tests | Web API | [<code>.github/workflows/ci.yml</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/.github/workflows/ci.yml)<br><code>- run: pytest --strict-markers -ra</code> |
| CI checks | tests | PerilMap website | [<code>.github/workflows/ci.yml</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/.github/workflows/ci.yml)<br><code>- run: npm run test:e2e</code> |
| Cloud Run release | puts online | Web API | [<code>scripts/deploy.sh</code>](https://github.com/Moghaddam-Labs/perilmap/blob/HEAD/scripts/deploy.sh)<br><code>gcloud run deploy &#34;&#36;{SERVICE}&#34; &#92;</code> |

</details>
<!-- bezel-diagram:end -->

Drawn by [Bezel Diagram](https://github.com/ShazMoghaddam/bezel-diagram) from
[`bezel-diagram.yml`](bezel-diagram.yml), with a line of code behind every arrow.

- `perilmap/core`: the region-agnostic core. It finds the region for a location and gathers a result
  from each peril. It knows nothing about any real place, and a test enforces that.
- `perilmap/regions/london`: the London plug-in. It reads the flood and heat files and supplies each
  result's wording, sources and links. The wording all sits in `wording.py`, so it's easy to review.
- `perilmap/api`: the web API in front of the core.
- `web`: the website, built with Next.js. Its colours, patterns and components are its design system.
- `data_test`: builds and checks the flood and heat data.

Adding a region or peril means writing a plug-in, not changing the core. Each plug-in returns a result
that must say what it means, how sure it is and what someone can do next, and must credit its sources.
A gap in the data can't carry a number, so it can never look like a low risk.

## Run the API

The API reads the built flood and heat files from the `grids/` folder.

```bash
PERILMAP_SHOW_DOCS=true uvicorn perilmap.api.main:app --no-access-log --port 8000
```

Then try it from another terminal window:

```bash
curl -X POST http://127.0.0.1:8000/v1/assessments \
  -H "Content-Type: application/json" \
  -d '{"latitude": 51.5074, "longitude": -0.1278}'
```

With `PERILMAP_SHOW_DOCS=true`, interactive docs are at `http://127.0.0.1:8000/docs`. They're off by
default.

| Endpoint | What it does |
|---|---|
| `POST /v1/assessments` | Takes a latitude and longitude, and returns a result for each peril |
| `POST /v1/zone-maps` | Takes a latitude, longitude and flood check, and returns the zones within the search area as map shapes, plus any areas with no data |
| `POST /v1/postcodes/lookup` | Takes a postcode, and returns its position through postcodes.io |
| `GET /health` | Says the API is running |

| Environment variable | What it does | Default |
|---|---|---|
| `PERILMAP_DATA_DIR` | Folder holding the built data files | `grids` |
| `PERILMAP_ALLOWED_ORIGINS` | Comma-separated websites allowed to call the API | None |
| `PERILMAP_TRUST_FORWARDED_FOR` | Use the proxy's client address header for rate limiting | Off |
| `PERILMAP_SHOW_DOCS` | Show the interactive docs | Off |
| `PERILMAP_CLIENT_RATE_LIMIT` | Requests per minute for each visitor | 30 |
| `PERILMAP_TOTAL_RATE_LIMIT` | Requests per minute across all visitors | 300 |

### Privacy

- Locations and postcodes are only accepted in request bodies, never in web addresses.
- Run the server with `--no-access-log`. The app doesn't log locations or postcodes, and error replies
  don't repeat them.
- Cloud Run's own request logs are turned off when deploying, because they'd keep visitors' internet
  addresses. Details are in the deployment guide.
- Rate limiting scrambles visitors' addresses with a key that's never saved, and forgets each one once
  its minute has passed.
- Postcode lookups go through our server, so postcodes.io sees the postcode but not who's searching.

## Run the website

You'll need Node.js 22. The website uses the live API unless you tell it otherwise.

```bash
cd web
npm ci
npm run dev
```

Open `http://localhost:3000`, and see every colour and component at `http://localhost:3000/design`.

The live API only answers requests from the live website. To try postcode search and the map on your
computer, run the API locally in another terminal window, from the repo root:

```bash
PERILMAP_ALLOWED_ORIGINS=http://localhost:3000 uvicorn perilmap.api.main:app --no-access-log --port 8000
```

Then create `web/.env.local` with this line, and restart `npm run dev`:

```bash
NEXT_PUBLIC_PERILMAP_API_URL=http://127.0.0.1:8000
```

Charts are drawn by [Bezel Charts](https://github.com/ShazMoghaddam/bezel-charts), pinned to a
release tag in `web/package.json`. Every chart's answer is also written out in words on its card.

The map comes from [OpenFreeMap](https://openfreemap.org/), which is free and needs no account. Its
worker file is copied into `web/public/vendor/` each time the site starts or builds.

The website draws London's boundary from a small copy made by `scripts/export_london_boundary.py`.
Run it again only if the boundary in `perilmap/regions/london/reference/` changes.

The borough chart's figures are worked out by `scripts/export_borough_flood.py` from the rivers and sea
grid and the London Datastore's borough boundaries, and saved to `web/src/lib/borough-flood.json`.
Run it again when the flood data is updated. The script's notes say where to get the boundaries.

The site follows WCAG 2.2 AA. Flood levels always have a name and a pattern as well as a colour, and
coral is only ever a brand accent, so it never signals risk. A test checks every colour pair in
light and dark.

The website's API types are generated from the API itself. After changing the API's responses, run
this from the repo root, and commit the result:

```bash
python scripts/export_openapi.py
cd web && npm run api:types
```

## Deploy

See [the deployment guide](docs/deployment.md). The API runs on Google Cloud Run in London, with a
monthly spend cap, a single server and rate limiting.

## Run the data test

You'll need Python 3.11 or newer. The test doesn't use a database or need any credentials.

**1. Set up**

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.lock
```

`requirements.lock` holds everything for development. The deployed app uses the smaller
`requirements.api.lock`.

**2. Download the data**

Download Greater London from each dataset as an ESRI Geodatabase, and unzip it into a `data/` folder.
Git ignores this folder. Surface water is too large to download in one go, so draw a few areas.
They can overlap.

- [Risk of Flooding from Rivers and Sea](https://environment.data.gov.uk/explore/96ab4342-82c1-4095-87f1-0082e8d84ef1?download=true), layer `rofrs_4band`
- [Risk of Flooding from Surface Water](https://environment.data.gov.uk/explore/b5aaa28d-6eb9-460e-8d6f-43caa71fbe0e?download=true), layer `rofsw`
- [Social and physical risk variables](https://cityhall.maps.arcgis.com/home/item.html?id=bc06d80731f146b393f8631a0f98c213), as a File Geodatabase

The heat step keeps only the temperature, borough name and area shape. The source's social measures,
such as income and ethnicity, are never read into PerilMap.

**3. Build the grid files and measure them**

Replace the paths with your own. List every download for a dataset in the same command.

```bash
python -m data_test inspect data/*.gdb
python -m data_test build rivers_and_sea data/rofrs_4band.gdb
python -m data_test build surface_water data/rofsw_1.gdb data/rofsw_2.gdb
python -m data_test coverage
python -m data_test heat data/GLA_ClimateRiskVariables.gdb
python -m data_test measure
```

The grid and heat files go in `grids/`, and the report goes in `reports/flood-data-test.md`. Each build prints
a coverage map, so you can spot any part of London that was missed.

The `coverage` command checks surface water against the official London boundary and updates
`perilmap/regions/london/reference/no_data_squares.csv`. Those squares show No data, because the files can't prove
whether they were downloaded. `measure` fails if that list no longer matches the grid.

| Where the pin is | Result shown |
|---|---|
| Outside the London boundary | Not available here yet |
| In a blank surface water square | No data |
| Within the search radius of a blank square or London's edge | Surface water result, marked as may be incomplete |
| Anywhere else in London | Full result |

## Run the tests

```bash
ruff check .
ruff format --check .
pytest
```

For the website, from the `web` folder:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Data sources

| Source | Publisher | Licence |
|---|---|---|
| [Risk of Flooding from Rivers and Sea](https://www.data.gov.uk/dataset/943d2bbb-aa08-45d1-96cb-42556cd01d94/risk-of-flooding-from-rivers-and-sea2) | Environment Agency | [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [Risk of Flooding from Surface Water](https://www.data.gov.uk/dataset/risk-of-flooding-from-surface-water3) | Environment Agency | [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [Climate Risk Mapping, mean air temperature](https://data.london.gov.uk/dataset/climate-risk-mapping) | Greater London Authority, Bloomberg Associates and Arup | [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/) |
| [GeoSure 5 km hex grid, shrink-swell](https://www.bgs.ac.uk/datasets/bgs-geosure-5-km-hex-grid/) | British Geological Survey | Open Government Licence |
| [Postcode lookup](https://postcodes.io/) | postcodes.io | Credited in each lookup reply |
| [Greater London and borough boundaries](https://data.london.gov.uk/dataset/statistical-gis-boundary-files-london) | Greater London Authority | [Open Government Licence v2.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/2/) |

© Environment Agency copyright and/or database right 2025. All rights reserved.

Contains National Statistics data © Crown copyright and database right [2015].

Contains Ordnance Survey data © Crown copyright and database right [2015].

## Licence

Proprietary. The source is public to view, but no rights are granted to copy, change or use it. See
[LICENSE](LICENSE).

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io/) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam/)
