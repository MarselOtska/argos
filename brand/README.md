# Argos brand

The mark is an eye. Its pupil is a crescent moon, because the watcher works at
night. Three stars sit above the lid: three of the hundred eyes.

Argos (Argus Panoptes) is the hundred-eyed giant of Greek myth. See
[ADR 0003](../docs/adr/0003-naming.md) for why the name fits.

## Files

| File | Use |
| --- | --- |
| `mark.svg` | The master mark. Colour, for light or dark pages that can show the dark pupil. Do not edit. |
| `mark-mono.svg` | One colour, follows `currentColor`. The pupil is a real cut-out. Use for print, stamps, embossing and anywhere a single ink is needed. |
| `app-icon.svg`, `app-icon.png` | 512 by 512 squircle tile. For app stores, a desktop icon, a README header. The PNG has transparent corners. |
| `favicon.svg` | Simplified for 16px, no stars. Switches colour with `prefers-color-scheme` inside the file. |
| `wordmark.svg` | Mark and the word "argos". Letters are hand-built paths, not a font. Ink follows `currentColor`. |
| `social-preview.svg`, `social-preview.png` | 1280 by 640 GitHub social card. Upload the PNG in the repository settings. |

## Palette

| Name | Hex | Role |
| --- | --- | --- |
| Night | `#0B0B1A` | Deepest background, the pupil |
| Deep indigo | `#1B1B4A` | Far end of the night gradient |
| Moon | `#9DB8FF` | Lid, stars, tagline on dark, iris start |
| Indigo | `#5B5BF0` | Iris end, accents, links on light |
| Starlight | `#E8ECFF` | Wordmark ink on dark |

The night gradient runs from Night at the top left to Deep indigo at the bottom
right. The iris gradient runs from Moon at the top left to Indigo at the bottom
right. Do not invent other gradients.

On light backgrounds use Deep indigo `#1B1B4A` for ink and Indigo `#5B5BF0` for
the iris.

## Clear space

Keep a margin of at least half the height of the eye (the lid, without the
stars) on every side of the mark. For the wordmark, keep at least the width of
the letter "o" free on every side.

## Minimum size

- Mark with stars: 32px wide.
- Below 32px, use `favicon.svg`, which drops the stars.
- Wordmark: 96px wide.

## Do

- Use `mark-mono.svg` when you have one ink.
- Put the colour mark on Night or on a clean light page.
- Keep the wordmark in lowercase: "argos".
- Say "Argos" with a capital A in running text.

## Do not

- Do not edit `mark.svg`. Derive a new file instead and document it here.
- Do not stretch, rotate, outline or add shadows to the mark.
- Do not recolour the iris outside the two palette gradients.
- Do not set the wordmark in a typeface. Use `wordmark.svg`.
- Do not use the mark with the pupil filled in on a dark background. The pupil
  must be darker than the iris, or a cut-out.
- Do not use the sleepytoken logo (the sleeping coin) as an Argos asset. It
  belongs to its author.

## Regenerating the PNGs

No build step is required. With Google Chrome installed, the PNGs were made by
loading the SVG in headless Chrome:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --default-background-color=00000000 --window-size=1280,640 \
  --screenshot=social-preview.png file://$PWD/social-preview.svg
```

For `app-icon.png`, wrap the SVG in a 512 by 512 HTML page first, so it fills
the window. Check every SVG still parses with `xmllint --noout brand/*.svg`.
