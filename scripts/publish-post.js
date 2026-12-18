#!/usr/bin/env node
// Publish a draft blog post: node scripts/publish-post.js <slug> <YYYY-MM-DD>
// Moves _drafts/<slug>.html to blog/, stamps the real date, removes noindex, and updates
// blog/index.html, the homepage "From the Redline Blog" cards (3 newest), sitemap.xml and llms.txt.
const fs = require('fs');
const [slug, iso] = process.argv.slice(2);
if (!slug || !/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) { console.error('Usage: node scripts/publish-post.js <slug> <YYYY-MM-DD>'); process.exit(1); }
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const [y, m, d] = iso.split('-').map(Number);
const long = `${months[m-1]} ${d}, ${y}`;
const base = 'https://redlinesiteservices.com';
const draftHtml = `_drafts/${slug}.html`, draftJson = `_drafts/${slug}.json`;
if (!fs.existsSync(draftHtml) || !fs.existsSync(draftJson)) { console.error('Draft not found: ' + draftHtml); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(draftJson, 'utf8'));
const nlOf = s => (s.includes('\r\n') ? '\r\n' : '\n');

// 1. the post itself
let post = fs.readFileSync(draftHtml, 'utf8')
  .replace(/\s*<meta name="robots" content="noindex, nofollow">/, '')
  .split('__DATE_ISO__').join(iso).split('__DATE_LONG__').join(long);
fs.writeFileSync(`blog/${slug}.html`, post);
fs.unlinkSync(draftHtml); fs.unlinkSync(draftJson);

// 2. blog index: new card first
let bi = fs.readFileSync('blog/index.html', 'utf8');
const desc = (post.match(/<meta name="description" content="(.*?)">/) || [])[1] || '';
const card = `      <!-- Post - newest -->
      <article class="blog-card">
        <picture><source srcset="../assets/images/${meta.img}.webp" type="image/webp"><img loading="lazy" src="../assets/images/${meta.img}.jpg" alt="${meta.alt}" class="blog-card-img" width="${meta.iw}" height="${meta.ih}"></picture>
        <div class="blog-card-body">
          <div class="blog-meta">
            <span class="blog-tag">${meta.tag}</span>
            <span class="blog-date">${long}</span>
          </div>
          <h2 class="blog-card-title"><a href="${slug}.html">${meta.title}</a></h2>
          <p class="blog-excerpt">${meta.card}</p>
          <span class="blog-read">Read Article <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg></span>
        </div>
      </article>

      <!-- Post -->`;
if (!/<!-- Post - newest -->/.test(bi)) { console.error('blog/index.html marker "<!-- Post - newest -->" missing'); process.exit(1); }
bi = bi.replace(/      <!-- Post - newest -->/, card);
fs.writeFileSync('blog/index.html', bi);

// 3. homepage: rebuild the three newest cards from the blog index
const cards = [...bi.matchAll(/<article class="blog-card">([\s\S]*?)<\/article>/g)].slice(0, 3).map(c => {
  const t = c[1], g = r => (t.match(r) || [])[1] || '';
  const dm = g(/<span class="blog-date">(.*?)<\/span>/).match(/^(\w+) \d+, (\d{4})$/);
  return { img: g(/src="\.\.\/assets\/images\/(.*?)\.jpg"/), alt: g(/alt="(.*?)"/), w: g(/width="(\d+)"/), h: g(/height="(\d+)"/),
    tag: g(/<span class="blog-tag">(.*?)<\/span>/), date: dm ? `${dm[1]} ${dm[2]}` : g(/<span class="blog-date">(.*?)<\/span>/),
    href: g(/<h2 class="blog-card-title"><a href="(.*?)">/), title: g(/<h2 class="blog-card-title"><a href=".*?">(.*?)<\/a>/), ex: g(/<p class="blog-excerpt">([\s\S]*?)<\/p>/) };
});
const arrow = '<svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>';
const home = cards.map(c => `      <div class="blog-card">
        <picture><source srcset="assets/images/${c.img}.webp" type="image/webp"><img loading="lazy" class="blog-card-img" src="assets/images/${c.img}.jpg" alt="${c.alt}" width="${c.w}" height="${c.h}"></picture>
        <div class="blog-card-body">
          <div class="blog-meta"><span class="blog-tag">${c.tag}</span><span class="blog-date">${c.date}</span></div>
          <div class="blog-card-title"><a href="blog/${c.href}">${c.title}</a></div>
          <div class="blog-excerpt">${c.ex}</div>
          <span class="blog-read">Read Article ${arrow}</span>
        </div>
      </div>`).join('\n');
let ix = fs.readFileSync('index.html', 'utf8');
const a = ix.indexOf('<div class="blog-grid">'), endMarker = '\n  </div>\n</section>\n\n<section class="contact-section', b = ix.indexOf(endMarker, a);
if (a < 0 || b < 0) { console.error('Could not find homepage blog grid'); process.exit(1); }
ix = ix.slice(0, a) + '<div class="blog-grid">\n' + home + '\n    </div>' + ix.slice(b);
fs.writeFileSync('index.html', ix);

// 4. sitemap + llms.txt
let sm = fs.readFileSync('sitemap.xml', 'utf8'); const sn = nlOf(sm);
const first = sm.indexOf('  <url>' + sn + '    <loc>' + base + '/blog/', sm.indexOf(base + '/blog/</loc>') + 1);
const entry = ['  <url>', `    <loc>${base}/blog/${slug}.html</loc>`, `    <lastmod>${iso}</lastmod>`, '    <changefreq>monthly</changefreq>', '    <priority>0.7</priority>', '  </url>'].join(sn) + sn;
sm = first >= 0 ? sm.slice(0, first) + entry + sm.slice(first) : sm.replace('</urlset>', entry + '</urlset>');
sm = sm.replace(new RegExp(`(<loc>${base}/blog/</loc>\\s*<lastmod>)[^<]*`), `$1${iso}`);
fs.writeFileSync('sitemap.xml', sm);
let ll = fs.readFileSync('llms.txt', 'utf8'); const ln = nlOf(ll);
ll = ll.replace('## Guides: Maintenance & Warning Signs' + ln, '## Guides: Maintenance & Warning Signs' + ln + `- [${meta.title.replace(/&amp;/g, '&')}](${base}/blog/${slug}.html): ${meta.card}` + ln);
fs.writeFileSync('llms.txt', ll);
console.log(`Published ${slug} dated ${long}. Review with "git diff", then commit and push.`);
