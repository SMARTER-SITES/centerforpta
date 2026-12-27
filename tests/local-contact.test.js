import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(file, 'utf8');

for (const sr of [false, true]) {
  const pages = sr ? 'src/pages/sr/' : 'src/pages/';
  const prefix = sr ? '/sr' : '';
  const language = sr ? 'sr' : 'en';

  test(`Local contact and insurance shortcuts stay in ${language}`, () => {
    const bio = read(pages + 'dr-jelena-djurovic.astro').split('</section>')[0];
    for (const route of ['contact', 'rates-and-insurance', 'prenatal-therapy', 'postpartum-therapy']) {
      assert.ok(bio.includes('href="' + prefix + '/' + route + '/"'), route);
    }
    const page = read(pages + 'contact.astro');
    const intro = page.split('</h1>')[1].split('</section>')[0];
    assert.ok(intro.includes('href="#message-form"'));
    assert.equal(page.match(/id="message-form"/g)?.length, 1);
    assert.ok(intro.includes('tel:+18472300045'));
    assert.ok(intro.includes('sms:${textPhone}'));
    assert.ok(!intro.includes('sms:+18472300045'));
    const referral = read('src/components/ReferralSource.astro');
    assert.match(referral, /'google-maps'/);
    assert.doesNotMatch(referral.split('<select')[1].split('>')[0], /required/);
  });

  test(`Contact intent in ${language} exposes no link text or destination`, () => {
    let click;
    const calls = [];
    const window = { gtag: (...args) => calls.push(args) };
    const document = {
      documentElement: { lang: language },
      addEventListener: (name, handler) => { if (name === 'click') click = handler; },
    };
    class Element {
      constructor(protocol, phone) {
        this.protocol = protocol;
        this.pathname = phone ?? (protocol === 'sms:' ? '+1-847-929-7040' : '+18472300045');
      }
      closest(selector) { return selector.includes(this.protocol) ? this : null; }
    }
    runInNewContext(read('src/scripts/contact-actions.js'), { window, document, Element });
    const tap = (protocol, options = {}, phone) => click({
      target: new Element(protocol, phone), isTrusted: true, ...options,
    });
    tap('tel:');
    tap('sms:');
    tap('https:');
    tap('tel:', {}, '+18478689369'); // Partner, never attribute this click to the practice.
    tap('tel:', {}, '+18479297040'); // Text line is not the office voice line.
    tap('sms:', {}, '+18472300045');
    tap('sms:', {}, '+18478689369');
    tap('sms:', { isTrusted: false });
    tap('tel:', { defaultPrevented: true });
    assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
      ['event', 'click_to_call', { send_to: 'G-N367CP9MSE', contact_method: 'phone', language }],
      ['event', 'click_to_text', { send_to: 'G-N367CP9MSE', contact_method: 'sms', language }],
    ]);
    window.gtag = () => { throw Error('Analytics unavailable'); };
    assert.doesNotThrow(() => tap('sms:'));
    delete window.gtag;
    assert.doesNotThrow(() => tap('tel:'));
  });
}

test('Only accepted submissions count, with a fixed form location and no submitted values', async () => {
  for (const [source, ok, bot, expected] of [
    ['contact-page-sr', true, '', 'contact_page'],
    ['footer-en', true, '', 'footer'],
    ['contact-page-en', false, '', null],
    ['footer-sr', true, 'trap', null],
  ]) {
    const events = [];
    let submit;
    const form = {
      querySelector: () => ({ value: source }), querySelectorAll: () => [],
      addEventListener: (_, fn) => { submit = fn; }, reportValidity: () => true,
      append() {}, setAttribute() {}, removeAttribute() {},
    };
    const document = { querySelectorAll: () => [form], createElement: () => ({ setAttribute() {} }) };
    const window = { gtag: (_, name, data) => events.push([name, data]), setTimeout() {} };
    class FormData extends Map {
      constructor() { super([['bot-field', bot], ['message', 'dummy'], ['referral-source', 'google-maps']]); }
    }
    runInNewContext(read('src/scripts/contact-forms.js'), {
      document, window, FormData, URLSearchParams, fetch: async () => ({ ok }),
    });
    await submit({ preventDefault() {} });
    assert.equal(events.length, expected ? 1 : 0);
    if (expected) {
      await submit({ preventDefault() {} });
      assert.equal(events.length, 1);
      assert.equal(events[0][0], 'generate_lead');
      assert.equal(events[0][1].form_location, expected);
      assert.doesNotMatch(JSON.stringify(events), /dummy|google-maps/);
    }
  }
});

for (const sr of [false, true]) {
  const pages = sr ? 'src/pages/sr/' : 'src/pages/';
  const components = sr ? 'src/components-sr/' : 'src/components/';
  const prefix = sr ? '/sr' : '';
  const language = sr ? 'sr' : 'en';
  test(`A single appointment link precedes the homepage photo in ${language}`, () => {
    const hero = read(components + 'Hero.astro');
    const intro = hero.split('<Image')[0];
    for (const slug of ['contact', 'rates-and-insurance']) {
      const href = 'href="' + prefix + '/' + slug + '/"';
      assert.equal(hero.split(href).length, 2);
      assert.ok(intro.includes(href));
    }
  });

  test(`Spanish is specified for testing in ${language}`, () => {
    const sources = [
      components + 'AuthorBioBox.astro',
      pages + 'dr-jelena-djurovic.astro',
      pages + 'immigration-evaluations.astro',
      pages + 'pre-surgical-psychological-evaluations.astro',
      pages + 'blog/what-to-expect-during-an-immigration-psychological-evaluation.md',
      pages + 'blog/2026-03-02-how-do-i-find-the-right-therapist.md',
    ];
    for (const file of sources) {
      const source = read(file);
      assert.ok(source.includes(sr ? 'Psihološko testiranje je moguće i na španskom.' : 'Psychological testing is also available in Spanish.'), file);
      assert.doesNotMatch(source, /therapy (?:is )?available in English, Serbian (?:and|or) Spanish|terapija (?:je )?dostupna na srpskom, engleskom i španskom/i);
    }
  });

  test(`Related reading in ${language} stays in the reader's language`, () => {
    const divorce = sr ? 'preispitivanje-posle-razvoda' : 'second-guessing-yourself-after-divorce';
    const help = sr ? 'trazenje-pomoci-posle-porodjaja' : 'asking-for-help-after-having-a-baby';
    const postpartum = sr ? 'postpartalna-depresija-i-anksioznost' : 'postpartum-depression-and-anxiety';
    const womens = read(pages + 'womens-mental-health-therapy.astro');
    for (const slug of ['self-compassion-therapy', 'divorce-counseling', 'blog/' + postpartum]) {
      assert.ok(womens.includes(prefix + '/' + slug + '/'));
    }
    assert.ok(read(pages + 'blog/why-am-i-so-hard-on-myself.md').includes('](' + prefix + '/blog/' + divorce + '/)'));
    assert.ok(read(pages + 'blog/' + help + '.md').includes('](' + prefix + '/blog/' + postpartum + '/)'));
  });
}
