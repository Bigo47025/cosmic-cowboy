# Roadmap

The site is one static page: a logo, a short introduction, two lists of product names, and a one-line pickup note. These are the three highest-value next improvements. None of them are started here.

## 1. Show each good, not only its name

Kitchen mixes share one size note (typically 8 oz, 32 oz, and 64 oz). The laundry powders, fabric softener, and simmer pots list a name only, with no photo.

Next: one card per item, with a photo and the sizes actually packed for that item. Use only facts already known for that good. Do not add health, ingredient, or safety claims.

## 2. Explain pickup without personal details

The Find us section is a single sentence, and the page has no links.

Next: say what a visitor should expect when they pick up. Do not add a street address, phone number, email address, or other personal contact details.

## 3. Remove the third-party font request

`index.html` loads Fraunces and Outfit from Google Fonts. `assets/css/styles.css` already falls back to Georgia and Segoe UI. That stylesheet request is the only off-site dependency.

Next: self-host those two families, or drop the Google stylesheet and use the fallbacks already named in CSS, so the page stays fully static.
