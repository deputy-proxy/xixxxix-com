# xixxxix.com

A small, browser-based editor for creating personalized Saint Nicholas letters on the family stationery and exporting them as A4 PDFs.

## Features

- Live A4 portrait preview with the Saint Nicholas stationery artwork
- Editable Romanian letter text and year
- Cormorant Garamond, EB Garamond and Caveat font choices
- Font size, line spacing and text alignment controls
- Optional Moș Nicolae signature
- One-click, single-page A4 PDF export
- Responsive editor for desktop and mobile

## Run locally

No build step or backend is required. Serve this directory with any static web server, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

The editor loads its typefaces from Google Fonts and jsPDF from cdnjs, so those features require an internet connection. The watercolor stationery background is stored locally in `assets/stationery-a4.webp`.

## PDF output

The page is rendered to a high-resolution canvas and embedded in a 210 × 297 mm PDF. This preserves the stationery, typography and Romanian diacritics consistently across devices. The PDF is a single-page A4 document.
