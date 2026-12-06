<div align="center">

<a href="https://bigo47025.github.io/cosmic-cowboy/"><img src="docs/hero.png" alt="Cosmic Cowboy screenshot" width="100%"></a>

# Cosmic Cowboy

**A one-page showcase for a small Greater Cincinnati homestead-goods brand.**

<a href="https://github.com/Bigo47025/cosmic-cowboy/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Bigo47025/cosmic-cowboy/actions/workflows/ci.yml/badge.svg"></a>
<a href="https://bigo47025.github.io/cosmic-cowboy/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-7c5cbf?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<img alt="CSS" src="https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live site →](https://bigo47025.github.io/cosmic-cowboy/)

</div>

**Homestead goods from Greater Cincinnati.**

Dry mixes for the kitchen, plus laundry and simmer-pot blends, made as a small local brand.

## The idea

Cosmic Cowboy is a small homestead-goods brand. The mixes are packed in jars so you can cook from the pantry or run a load of laundry without a long ingredient list.

Pickup is in Greendale, Indiana.

## In the pantry

Kitchen dry mixes, typically offered in 8 oz, 32 oz, and 64 oz jars:

- Buttermilk Biscuit
- Country Gravy
- Cornbread
- Buttermilk Pancake
- Cream of Everything
- Chicken Bouillon
- Beef Bouillon

## Around the house

- Clean Cowboy laundry powder and scent booster
- Free Spirit laundry powder
- Free Spirit fabric softener
- Moonlit Lavender laundry powder and scent booster
- Sage and Linen laundry powder and scent booster
- Autumn Harvest simmer pot
- Fireside simmer pot

This repository is a public showcase and a simple [GitHub Pages](https://bigo47025.github.io/cosmic-cowboy/) site. Brand marks belong to Cosmic Cowboy.

## Tech

- HTML
- CSS
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/cosmic-cowboy.git
cd cosmic-cowboy
python3 -m http.server 8000   # then open http://localhost:8000
```

## Checks

```sh
npm ci
npx playwright install chromium
npm test
```

GitHub Actions runs the same tests on every push and pull request. Later work is listed in [ROADMAP.md](ROADMAP.md).

## Project structure

```text
cosmic-cowboy/
├── .github/workflows/
│   └── ci.yml  # smoke tests on push and pull request
├── assets/
│   ├── css/  # styles
│   │   └── styles.css
│   └── img/  # icons and images
│       ├── hero-bg.svg
│       ├── logo-192.png
│       └── logo.jpg
├── docs/
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/
│   └── smoke.spec.js
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
├── package.json
├── package-lock.json
├── playwright.config.js
├── README.md
└── ROADMAP.md
```

## License

Released under the [MIT License](LICENSE).
