# The puppet cast

The ten figures in `dist/assets/cast/` and the props in `dist/assets/set/` were modelled and lit for LesMisNotes on 31 December 2026, with Blender's Python module. They are original designs: stylised puppets of Hugo's fictional characters. None is based on a performer, a production photograph, a poster, the musical's logo or a historical illustration, and nothing was traced or copied. They replace the flat SVG portraits of October 2026, which remain in the repository's history.

## The set

- Valjean: white hair and beard, green coat, a silver candlestick.
- Javert: top hat, caped navy coat, cane.
- Bishop Myriel: purple cassock, red skullcap, the other candlestick.
- Fantine: fair curls, rose dress, a sealed letter.
- Cosette: auburn hair, pale dress, a rose.
- Marius: dark hair, blue coat, a book.
- Éponine: long dark hair with a red band, a lantern.
- The Thénardiers: a pair on one base.
- Enjolras: fair hair, navy waistcoat, cockade and red flag.
- Gavroche: a child's proportions and a cap.
- Props: onion soup, scales with a loaf and shackles, a question mark in stage bulbs, and a pop-up book of Paris with a barricade.

Props in the figures' hands come from the opening of the story and do not disclose later events.

## Files

- `<id>-face.webp`: 400 x 400, for small round places. The colour behind it comes from CSS (`CAST_COLORS` in `app.js`).
- `<id>.webp` and `<id>-s.webp`: the whole figure, transparent. All figures share one vertical crop, so their relative heights hold when they stand together. Sizes are listed in `CAST_SIZE` and checked by a test.
- `turn/<id>.webp`: 28 frames of 300 x 400 in a 7 x 4 sheet, fetched only when a visitor turns the puppet.

## Accessibility

Figures sit beside a visible name, so they carry `alt=""`. The turning puppet is a slider that answers to the arrow keys. Movement stops when the visitor asks for reduced motion. Colour is never the only cue.
