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

## Changing the soundboard

Everything on it is in `src/data/soundboard.ts`: nine things, then nine songs.

To swap a song, replace its entry. This is enough:

```ts
{ title: 'Centerfield', artist: 'John Fogerty', year: 1985 },
```

It gets a plain card with the title on it, and GitHub looks up its 30-second clip on
iTunes when the site is published. The log of the deploy says which clips it found
(Actions tab, the latest run, the Build step). If it picks the wrong recording, open
the song on Apple Music in a browser and paste the address in as `apple`. The address
needs the `?i=` part at the end, which is the song rather than the album.

To put a picture on the card, save it in `public/media/cards/` and name it in the entry.
About 450 pixels wide is plenty.

```ts
{
  title: 'Centerfield',
  artist: 'John Fogerty',
  year: 1985,
  photo: { file: 'centerfield.webp' },
  colors: ['#2e6f8e', '#f2b632'],
},
```

If somebody else took it, add `by`, `title` and `link` to `photo` and it's listed in the
credits at the bottom of the page. Those say the photos are under CC BY 2.0, so that's
the license to look for.

For a card with a layout of its own, copy one of the files in `src/components/cards/`,
change it, and put its name in the entry as `card`. Anything inside `:global(.is-on)` in
the styles is what happens while it plays.

The sounds for the things are made in `src/lib/sounds.ts`, one function each, and
the organ is in `src/lib/organ.ts`.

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
src/data/          facts, the soundboard, numbers behind the plots
src/content/       one file per research project
src/pages/         one file per page
src/components/    the pieces, with the cards in cards/ and the plots in figures/
src/lib/           sounds, the organ, the energy surface on the home page, links
src/scripts/       what runs in the browser
src/styles/        colours and type
scripts/           the checks below
```

`/about/`, `/publications/` and the old project addresses forward to the pages that
replaced them.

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
&copy; Krishiv Potluri, apart from the photos credited at the bottom of the soundboard.
Those are by the people named there, under
[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), and have been cropped.

The fonts are Lato, Commit Mono, Bowlby One, Anton and Barlow Condensed, all under the
SIL Open Font License. The credits and the license are in `public/fonts/OFL.txt`.
