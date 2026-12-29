# mikevertx.co

This is a multi-page static site as of December 28, 2026 (version 7).

**Do not push the old single-page `index.html` over this.** `index.html` is now only the home page.
Every brand has its own page at `/work/<brand>/index.html`, and all brands are listed in `/clients/index.html`.

- Edits to one brand: change that brand's page, plus its tile in `/clients/` or `/work/` if the name, logo or caption changes.
- New logos go in `img/c/`, photos in `img/g/`.
- The brand total appears on the home page, `/clients/`, `/work/`, `app.js` and `llms.txt`. Keep them the same.
- The pages are generated. The generator and its data are saved with the version 7 files in Dropbox:
  `WEBSITES_Claude/03_CLIENT WEBSITES/MikeVertx/v7/`. Hand edits must be copied there or the next build will drop them.
- The last single-page version is on the branch `v6-single-page`.
- Mike's own words win over old records: Remy Martin V was off-premise only (white dresses); Remy Martin VSOP was on and off-premise (red dresses) and had the Ringleader program. They are two separate brands.
- December 28, 2026 redesign: company and website cards, the three-discipline banner, testimonials and the origin story live in `lux.py`; timeline logos and links live in `tl.py`.


## v9 (Dec 29, 2026)
- nx.py and nx.css hold the new sections; form9() and next9() in gen.py add the form and the back/next links to every page.
- /companies/ redirects to /about/#companies.
- api/contact.js sends through Resend when RESEND_API_KEY is set; otherwise the page falls back to FormSubmit.
