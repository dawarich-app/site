# Travel passport sharing in the Rails application

The owner can share an illustrated PNG from the current page at
`/users/digests/:year/wrapped`. A desktop spread offers the topics of both
pages. Narrow layouts offer the active page. Both halves of the map use
the same summary. Covers and awards have no image action. The existing list
under the book remains available for direct downloads.

The dialog previews the same 1080 × 1920 PNG file passed to Web Share or
downloaded. It never screenshots the owner's page. Sharing a file does not
create a public link. When a setting changes, the Wrapped controller closes
the preview, revokes its object URL and discards cached files. The next
preview uses the current versioned action URLs from the Turbo response.

## Rendering and visibility

- `Users::Digests::Wrapped::Scenes` derives captions from yearly aggregates.
  The owner sees all available facts. The shared book and PNGs use only
  public scenes. The summary reuses an allowed caption. A hidden distance
  also removes the peak month's share of the annual total.
- `app/services/users/digests/wrapped/card_story.svg.erb` draws the summary
  and common frame. The six other topics use the templates in the adjacent
  `art/` directory. The city skyline and ticket diagram are decorative.
  They contain no route coordinates, dates of visits or city names.
- The owner image endpoint accepts a one-based `sheet` on `countries.png`.
  Each sheet matches up to six stamps in passport order. Missing sheets
  return 404. The sheet is part of the server and client cache keys.
  Hidden counts disable the countries card. A hidden map replaces country
  names with a neutral seal. Annual totals remain annual on every sheet.
- Public links retain their existing visibility controls. Dates and awards
  are available in the book and its PDF. Email and Open Graph
  previews have separate layouts.

## Lifetime and annual editions

Owners can open `/users/digests/lifetime/wrapped` from Insights, the digest
list or any annual passport. The selector lists ready, eligible editions
within the plan window. Lifetime is built on demand from scoped monthly
statistics, including the current year. A ready digest can supply missing
country names and code-only visits. Its distance is used only for years
with no monthly records. Annual snapshots that overlap the plan cutoff
are excluded. No new digest, share token or public card is persisted.

The slider changes the map through the selected year. Figures cover the
entire accessible period. A year counts if it has distance or a named
country. Cities are distinct within each canonical country. Coverage is
the fraction of the achievement country catalog visited, independent of
land area. The first year wins a tie for the greatest distance.

Annual transport tickets reuse the digest's top four positive mode shares,
excluding stationary and unknown. Each percentage still uses the total
tracked time. The existing transport switch controls both tickets and the
transport image. Public Cloud links lead to the synthetic demo at
`dawarich.app/passport/` in the site repository. Self-hosted links stay local.

## Records and PDF

The owner can download an A4 PDF from either book's URL by appending
`.pdf`. The annual download reads the saved visibility on the server
and rejects a stale sharing version with HTTP 409. It does not enable
sharing. Lifetime downloads are private and include the accessible history.
Both responses use private, no-store caching. The public page has no export
endpoint. `Users::Digests::Wrapped::Printable` consumes the passport presenter,
including visibility-filtered awards and records, and streams SVG pages into
a temporary directory for one bounded `rsvg-convert` invocation.

`Users::Digests::Wrapped::History` supplies annual and Lifetime records.
Annual results stop at the edition year. The separate records switch defaults
to off. Location details also require the map and, for cities, city names.
Visits in two different years describe observations in the available data.
The [user guide](/docs/features/travel-passport) covers display rules.

## Verification

From the Rails repository, run `bundle exec rspec spec/services/users/digests/wrapped spec/requests/users/wrapped*spec.rb spec/requests/shared/digests_spec.rb spec/regressions/i18n_wrapped_locale_parity_spec.rb` and `npm test`.
Use a synthetic digest with more than six countries to check multiple visa
sheets. Switch from desktop to a phone width while reading, change the
selected topic, hide counts, then reopen the preview. Check that the old
PNG is unavailable and that public links show no owner controls.
