# krishiv_portfolio

The source for my site, https://kishpish.github.io/krishiv_portfolio/

It's a static [Astro](https://astro.build) site. Every push to `main` builds it
and puts it live.

```
npm install
npm run dev        # http://localhost:4321/krishiv_portfolio/
npm run build      # writes dist/
npm run preview    # serves dist/ the way it will deploy
```

## Changing the moodboard

Everything on it is in `src/data/moodboard.ts`, in the order it appears: down the first
column, then the next. To move something, move its entry. To take it off, delete it.

A song needs a title and an artist:

```ts
{ kind: 'song', title: 'Passionfruit', artist: 'Drake' },
```

GitHub looks up its 30-second clip on iTunes when the site is published, and picks the
clean version if there are two. The log of the deploy says which clips it found (Actions
tab, the latest run, the Build step). If it picks the wrong recording, open the song on
Apple Music in a browser and paste the address in as `apple`. The address needs the
`?i=` part at the end, which is the song rather than the album.

For a photo, save it as a JPEG or PNG in `src/assets/moodboard/` and add:

```ts
{ kind: 'photo', file: 'hoop.jpg', alt: 'The shadow of a basketball hoop' },
```

`alt` is what's in it, for people who can't see it. Any size will do, since the build makes
the smaller copies. This repository is public, so take the location off a photo from your
phone before you add it.

If somebody else took it, add `by`, `title` and `link` and it's listed in the credits at
the bottom of the page. Those say the photos are under CC BY 2.0, so that's the license
to look for.

## Changing a fact, or the baseball page

Names, links, papers, honors and the text on the Me page are all in
`src/data/canonical.yaml`. The build checks the file, so a typo or a missing field
stops it with a message.

- **A paper gets accepted:** change its `status` from `preprint` to `accepted`, put the
  conference in `venue`, update the `year` and take out `submitted_to`. Once you've
  presented it, add `presented:` and the city.
- **A new paper:** add it to `publications`. Set `project:` to the name of a research
  file to connect the two.
- **A new honor:** add it to `honors`. The first three with `featured: true` are on
  the home page.
- **The baseball passage:** `me_page.passage`, one paragraph per item.

## Changing the CV

Replace `public/cv.pdf`. The date next to the link comes from git, so it updates by
itself.

## Adding a research project

Add a file to `src/content/research/`, copying one that's there. The fields are
described in `src/content.config.ts`. The page shows the title, the summary, the
abstract and the figure. `problem`, `approach`, `result`, `headline`, `landscape` and
the text under the frontmatter are notes and don't appear anywhere on the site.

Plots are drawn from the numbers in `src/data/figures/` by the components in
`src/components/figures/`. A new one has to be added to the list in
`src/components/ProjectFigure.astro`.

## Where things are

```
src/data/          facts, the moodboard, numbers behind the plots
src/content/       one file per research project
src/pages/         one file per page
src/components/    the pieces, with the plots in figures/
src/lib/           the energy surface on the home page, song lookups, share images, links
src/scripts/       what runs in the browser
src/assets/        fonts, and the photos on the moodboard
src/styles/        colours and type
scripts/           the checks below
```

`/soundboard/`, `/about/`, `/publications/` and the old project addresses forward to the
pages that replaced them.

## Checks

```
npm run check        # types
npm run build
npm run check:links  # every link inside the site goes somewhere
npm run audit        # em dashes, page titles, headings, alt text
npm run preview -- --port 4321 &
npm run audit:contrast -- http://127.0.0.1:4321/krishiv_portfolio
```

`npm run check` also runs when you push, and an error there stops the deploy.

## Hosting

GitHub Pages, set to deploy from GitHub Actions. The workflow reads the address from
the Pages settings, so a custom domain only needs a `public/CNAME` file and the DNS
records.

## License

The code is MIT. The writing, the photos and the research descriptions are
&copy; Krishiv Potluri, apart from the photos credited at the bottom of the moodboard.
Those are by the people named there, under
[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

The fonts are Lato and Commit Mono, both under the SIL Open Font License. The credits and the license are in `public/fonts/OFL.txt`.
