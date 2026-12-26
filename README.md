# gemmaspence.com

Static copy of the Squarespace site at www.gemmaspence.com, hosted on Vercel. There is no build step.

- `public/`: the pages, plus the styles and scripts they use (`_a/`)
- `public/img-<width>/`: each image in seven sizes; `vercel.json` maps `/img/<file>?format=750w` to the right one
- `public/contact-form.js`: makes the contact form open the visitor's email app, as Squarespace's form handling isn't available here
- `original-images/`: full-size originals, not published

Fonts (Adobe Fonts) and maps (Google Maps) still load from those services using Squarespace's keys.
