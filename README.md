# Classic YouTube Studio Analytics

A userscript that brings back the classic YouTube Studio Analytics layout — the big headline, the metric tabs with "vs previous period" comparisons, and the interactive line chart — for your channel and for every video. YouTube's newer cards stay on the page underneath, restyled to match.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Firefox, Chrome, Edge, Safari).
2. Open **[classic-studio-analytics.user.js](https://raw.githubusercontent.com/bootitup-1/classic-studio-analytics/main/classic-studio-analytics.user.js)** and click **Install** when Tampermonkey asks.
3. Open YouTube Studio → Analytics (or a video's Analytics) and reload.

Tampermonkey checks this repo for updates automatically.

## Engaged views

YouTube now counts every start or replay as a view, especially for Shorts. Engaged views is the older, stricter count, and it's the one revenue and RPM are based on, but YouTube only shows it inside Advanced mode. This script puts it in front:

- An **Engaged views** tab on the main Overview chart for your channel and for every video and Short, with a daily graph and a comparison to the previous period.
- **Engaged views** next to Estimated revenue and RPM on the Revenue tab.
- An Engaged views column in the top content tables.
- For Shorts, Engaged views also appears on the Reach and Engagement tabs.

## What you get

- **Channel tabs:** Overview, Content, Audience, Revenue (Research opens YouTube's own page).
- **Video tabs:** Overview, Reach, Engagement, Audience, Revenue.
- Click a metric to switch the chart in place; hover for daily values.
- Engaged views on the Overview, RPM taken from YouTube's own RPM figure, and comparisons for every metric, revenue included.
- Date ranges: last 7 / 28 / 90 / 365 days, lifetime, this/last year, this/last month, since published (videos), and a custom range.
- Top YouTube search terms and top external sources on the Content tab.
- **Shorts:** the script recognises Shorts. Their Reach tab shows views, engaged views and unique viewers, because thumbnail impressions and click-through rate don't mean much for the Shorts feed. Headlines say "Short" instead of "video".
- All of YouTube's own cards (traffic sources, channels your audience watches, what your audience watches, demographics, etc.) shown below, in the same style.

The date picker controls the classic chart and the lists above it. YouTube's own cards keep their own period chips.

YouTube only reports unique and returning viewers for periods of 90 days or less. For longer ranges (lifetime, 365 days, a year) those tabs show "—" with a note to pick a shorter range.

## Privacy

The script runs only on `studio.youtube.com`, uses your existing signed-in Studio session to request your own analytics (the same requests Studio makes), and sends nothing anywhere else. It contains no account IDs or keys; it reads them from the page at run time. The only things it stores are your selected date range and custom dates, in your browser's localStorage.

## Disclaimer

Unofficial and not affiliated with YouTube or Google. It relies on Studio's internal (undocumented) analytics endpoint and page layout, so a YouTube update can break it at any time — please open an issue if it does.

## License

MIT
