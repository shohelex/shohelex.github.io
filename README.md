# shohelex.github.io

The portfolio of Md Shohel Khan: https://shohelex.github.io/

Plain HTML, CSS and one small script. There is nothing to build.

| File | What it is |
|---|---|
| `index.html` | The portfolio |
| `portfolio.css` | Its styles |
| `scenes.js` | The animated pictures, the video player and the visitor counter |
| `daylight/`, `privacy.html`, `terms.html`, `style.css` | Pages of the Daylight app. Google sign-in uses the addresses of the privacy policy and the terms, so they must not move |
| `daylight/moon-bangladesh.txt` | The first day of each Hijri month in Bangladesh, as announced. The Daylight app reads it at this address. After each announcement, replace the `?` of that month with the date |

To preview it, run `python -m http.server 8000` in this folder and open http://localhost:8000/.

After changing `portfolio.css` or `scenes.js`, also change the `?v=` value on its link in `index.html`. Otherwise visitors can get the new page with the old file for up to ten minutes.

## License

The code is under the MIT License, see [LICENSE](LICENSE).

The license does not cover the portrait, the screenshots, the video image or the text about my work. The Inter font in `fonts/` has its own license, see [fonts/OFL.txt](fonts/OFL.txt). The logos in the contact section belong to their owners.
