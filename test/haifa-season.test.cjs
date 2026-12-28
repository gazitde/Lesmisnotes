'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
for (const lang of ['he', 'en']) {
  const read = page => readFileSync(`dist/${lang}/${page}/index.html`, 'utf8');
  test(`${lang} Haifa source links and dated announcement survive without JS`, () => {
    for (const page of ['israel', 'watch']) {
      const html = read(page);
      const section = html.match(/<section class="haifa-season"[\s\S]*?<\/section>/)?.[0];
      assert.ok(section);
      assert.match(section, /2026\/27/);
      assert.match(section, /<time datetime="2026-12-28">/);
      assert.match(section, lang === 'he' ? /לא מצאנו בלוח התיאטרון מועדים/ : /listed no performance dates/);
      assert.ok(section.includes('href="https://www.ht1.co.il/Show"'));
      assert.ok(section.includes(`href="/${lang}/before/"`));
      assert.ok(section.includes(`href="/${lang}/${page === 'watch' ? 'israel' : 'watch'}/"`));
      assert.doesNotMatch(section, /<iframe|data-action|autoplay/);
      assert.doesNotMatch(html, /"@type":"(?:Event|TheaterEvent|Offer)"/);
      assert.match(html.match(/<title>.*?<\/title>/)[0], lang === 'he' ? /חיפה/ : /Haifa/);
      if (page === 'watch') {
        assert.ok(section.includes('href="https://www.ht1.co.il//ContentPage?Id=122"'));
        assert.ok(html.includes('datetime="2026-10-11"'));
      } else {
        assert.ok(section.includes('href="https://user-1723486.cld.bz/ht1-2027"'));
        for (const year of ['1987', '2016', '2027']) assert.ok(section.includes(year));
      }
    }
    const note = read('before').match(/<aside class="haifa-season haifa-visit">[\s\S]*?<\/aside>/)?.[0];
    assert.ok(note && note.includes(`href="/${lang}/watch/"`));
    assert.match(note, lang === 'he' ? /חיפה.*לונדון/ : /Haifa.*London/);
  });
}
