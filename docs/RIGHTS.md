# Rights and attribution

The guide contains original bilingual commentary, interfaces and illustrations, alongside attributed references to Victor Hugo’s novel and later adaptations. A public repository does not make every included work public domain or give permission to reuse songs, translations, videos or publisher text.

The locally hosted photographs and historical images carry their individual Creative Commons/public-domain terms in the image manifests and visible captions. Preserve author, source, exact licence link and modification notice when redistributing them; share-alike obligations apply to relevant image derivatives. The whole-frame local renditions do not imply ownership of the originals.

`dist/vendor/leaflet/LICENSE` contains Leaflet’s applicable licence. YouTube videos are embedded or linked from original channels, never redistributed as local recordings. OpenStreetMap attribution must remain visible and its tile usage policy must be respected.

The recipe instructions are original adaptations, not copied publisher instructions or photographs. Linked source ratings belong only to the original recipes, not the adaptations in this guide. The core novel’s public-domain status does not automatically cover every translation or later adaptation.

The site’s operator should settle the desired licence for their own original code and writing before describing the whole repository as open source. No blanket licence is applied here.

## Local Hebrew type
Noto Sans Hebrew (regular and bold), © Google, is locally bundled under SIL OFL 1.1. Full notice: `dist/assets/fonts/OFL.txt`. WOFF container conversion only; no third-party font requests.

## Victor Hugo: Le burg à l’ange

`dist/assets/hugo-castle-with-angel.jpg` is the full-frame 3448×2160 image of Victor Hugo’s drawing, c. 1863, supplied by Paris Musées / Maisons de Victor Hugo Paris-Guernesey under CC0 1.0. The official IIIF manifest identifies the exact image and license; see `docs/hugo-art-license.json`. The page preserves credit, collection link and license link. The drawing illustrates Hugo’s visual vocabulary; the site does not identify it as a drawing used in the stage projections. The observation paragraph is original commentary.

## Character sharing cards

`dist/assets/characters/` holds one sharing cover for each character: the site’s own puppet, the name in both languages and the site’s logo. They are not performer photographs or depictions authenticated by Hugo. The text layer of each cover is kept beside it as an SVG.

## Victor Hugo: two further drawings

`dist/assets/hugo-ma-destinee.jpg` is the museum-provided 585×397 full-frame JPEG of Hugo’s original 1857 drawing, inventory 927, rather than a later engraving after it. `dist/assets/hugo-eddystone.jpg` is the museum-provided 520×975 full-frame JPEG of his 1866 Eddystone Lighthouse drawing, inventory 181. Both carry CC0 1.0 credits and exact collection links. `docs/hugo-art-gallery-licenses.json` records sources, dimensions, checksums and visual review. The three thumbnail files are proportional reductions without cropping. The existing castle drawing is unchanged. The general connection between Hugo’s art and the production is sourced to the designers; no claim is made that these particular drawings appeared in the projections.

## The puppet cast and the globe (31 December 2026)

`dist/assets/cast/` and `dist/assets/set/` hold original 3D figures and props made for this site. They are not performer likenesses, production photographs or historical images. See `CHARACTER_PORTRAITS.md`. The covers in `dist/assets/share/` and `dist/assets/characters/` are staged with the same figures by `scripts/build-share-cinema.cjs`.

The globe in `dist/world.js` draws its land from Natural Earth data, which is in the public domain. The productions in `docs/world-productions.json` are facts, each with the pages it was checked against; `scripts/build-world.mjs` turns them into `dist/world-data.js`.
