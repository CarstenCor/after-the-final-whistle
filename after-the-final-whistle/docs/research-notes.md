# Research notes — source-preserving extraction

This file documents the research framing already present in the supplied HTML. No additional primary research or external fact-checking has been conducted for this export.

## Main research question

Can football’s biggest event create an economic story beyond the pitch?

## Narrative structure

- **Where did the money go?** (`#cost`)
- **Did the spotlight bring visitors?** (`#tourism`)
- **Where did the increase come from?** (`#origins`)
- **What did visitors spend in Croatia?** (`#money`)
- **What the ministry funded** (`#investment`)
- **Methods and sources** (`#sources`)

## Key distinctions carried over from the source

- Five host editions: Germany 2006, South Africa 2010, Brazil 2014, Russia 2018, Qatar 2022.
- Host figures are not one consistent accounting type: realised spending, contract values, funding plans, and estimates are distinguished in the original article. **Do not interpret them as directly comparable tournament-only costs.**
- For tourism, the baseline is the complete calendar year before the tournament and the follow-up the complete calendar year after. A change does **not** prove a football-related causal effect.
- The article follows Croatia (2017 versus 2019) in more detail, with origin-country arrival figures, Eurostat travel receipts, and published tourism-development grant decisions.
- Arrivals are accommodation check-ins for Croatia, not necessarily unique visitors.
- Public funding and private visitor spending do not represent a demonstrated direct causal flow from the 2018 final to a specific Croatian grant.
- Currency conversions use historical, nominal US-dollar rates as specified in the article's exchange-rate table.

## Data inventory

- `data/article-data.json`: structured cases and origin rows embedded in the original document.
- `data/world-outlines.geojson`: geographical polygon data embedded in the original document.
- `data/source-links.json`: deduplicated external links extracted from the original HTML, **not individually verified**.
- Additional host budgets, detailed grant recipients, exchange-rate table, and narrative citations remain in `index.html` to preserve the original reporting and accessibility.

## Research tasks before final publication

1. Reopen and verify referenced government, statistical and other primary-source documents.
2. Record retrieval dates, source versions, geographic coverage and currency-conversion scripts in a reproducible research log.
3. Review comparability and selection bias across the five selected post-tournament tourism cases.
4. Editorially trim long appendices only after the underpinning data are exported to separate tabular data files.
5. Test mobile map behaviour, screen-reader navigation, and GitHub Pages delivery.
