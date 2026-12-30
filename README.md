# akashtandon.in

My personal website and blog. Built with Jekyll, no theme, and hosted on GitHub Pages.

```bash
bundle install
bundle exec jekyll serve   # http://localhost:4000
```

- **Homepage:** `index.html`. The stick figure and its drawings are in `assets/js/figure.js`.
- **Posts:** `<category>/_posts/YYYY-MM-DD-title.md`. `hidden: true` keeps a post out of the main blog list.
- **Projects:** one file each in `_projects/`. Adding a `home:` line also puts it on the homepage.
- **Styles:** `assets/css/site.css`.

Analytics and comments only load in production builds (`JEKYLL_ENV=production`, which GitHub Pages sets).
