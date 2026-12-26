import fs from 'node:fs';
import {gitDate} from './lastmod.mjs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {parseHTML} from 'linkedom';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'dist');
const report=JSON.parse(fs.readFileSync(path.join(root,'migration-report.json')));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'source/manifest.json')));
const errors=[];let links=0,blocks=0;
const clean=s=>s.replaceAll('Aliboby88','Kannchung').replaceAll('sales@chinairantrucks.com','sales@khorgosirantruck.com').replaceAll('8613237401856','8615876207182').replace(/(?<![@\w])chinairantrucks(?:\.com)?(?![\w])/g,'khorgosirantruck').replace(/\s+/g,'').trim();
const fileFor=p=>path.join(out,decodeURI(p.endsWith('/')?p+'index.html':p));
const parsed=new Map();
for(const {route} of report)parsed.set(route,parseHTML(fs.readFileSync(fileFor(route),'utf8')).document);
for(const {route} of report){
  const d=parsed.get(route),src=path.join(root,'source',route.endsWith('/')?route+'index.html':route);
  const original=parseHTML(fs.readFileSync(src,'utf8')).document;
  if(/sales@chinairantrucks\.com|13237401856|Aliboby88/.test(d.toString()))errors.push(`Old contact remains: ${route}`);
  const text=clean(d.querySelector('main').textContent);
  for(const e of original.querySelectorAll('main p,main h1,main h2,main h3,main li,main td,main th,main caption,main figcaption,main label,main legend,main option,main summary,main .fig,main .stat-label,main .ttl')){
    if(['/', '/en/', '/zh.html'].includes(route)&&e.closest('.home-hero,.cargo-stats,.badges-sec,#lanes,#route,#compare,#faq'))continue;
    const row=e.closest('.way-row');
    if(route.endsWith('/articles/')&&row&&![row,...row.querySelectorAll('a[href]')].filter(a=>a.matches('a[href]')).some(a=>/\/articles\/(cbm-gross-weight|yiwu-or-shenzhen|turkmenistan-transit)\//.test(new URL(a.getAttribute('href'),'https://x'+route).pathname)))continue;
    const expected=clean(e.textContent);blocks++;
    if(expected&&!text.includes(expected))errors.push(`Missing content ${route}: ${expected.slice(0,70)}`);
  }
  for(const a of d.querySelectorAll('[href],[src],[srcset]')){
    const refs=['href','src'].map(x=>a.getAttribute(x)).filter(Boolean);
    if(a.hasAttribute('srcset'))refs.push(...a.getAttribute('srcset').split(',').map(x=>x.trim().split(/\s+/)[0]));
    for(const ref of refs){
      if(!ref.startsWith('/')&&!ref.startsWith('#'))continue;
      links++;const u=new URL(ref,'http://local'+route),f=fileFor(u.pathname);
      if(!fs.existsSync(f)){errors.push(`Missing target ${route}: ${ref}`);continue;}
      if(u.hash){const target=parsed.get(u.pathname);if(target&&!target.getElementById(decodeURIComponent(u.hash.slice(1))))errors.push(`Missing anchor ${route}: ${ref}`);}
    }
  }
  if(!d.querySelector('h1'))errors.push(`Missing H1 ${route}`);
  for(const script of d.querySelectorAll('script[src]'))if(!['/assets/quote-form.js','/assets/posthog.js','/assets/wa-float.js'].includes(script.getAttribute('src')))errors.push(`Unexpected runtime script ${route}`);
  for(const a of d.querySelectorAll('header .languages a')){
    const target=a.getAttribute('href'),expected=a.getAttribute('lang');
    if(parsed.has(target)&&parsed.get(target).documentElement.lang!==expected)errors.push(`Language mismatch ${route}: ${target}`);
  }
}
for(const m of fs.readFileSync(path.join(out,'assets/site.css'),'utf8').matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g))if(!fs.existsSync(fileFor(m[1])))errors.push(`Missing CSS asset ${m[1]}`);
if(manifest.errors.length)errors.push('Source snapshot has download failures');
const uniqueArticleSlugs=new Set(['packing-marks','why-no-days','sarakhs-after-entry','khorgos-vs-wuqia','quote-five-items','khorgos-journey','road-vs-sea-vs-air','tracking-on-khorgos','entry-ports','tir-on-khorgos','sensitive-cargo-documents','service-boundaries','kz-transit','mashhad-or-tehran','first-shipment-checklist','sarakhs-entry-not-destination','khorgos-export-customs','cbm-gross-weight','from-khorgos','yiwu-or-shenzhen','turkmenistan-transit','khorgos-no-kyrgyz-tax','khorgos-quote-check','khorgos-cost-per-unit','loading-and-securing','dogharoun-process-lessons-khorgos','khorgos-transit-directive-winter']);
const keptSource=new Set(['/','/en/','/zh.html','/zh/','/articles/','/en/articles/','/zh/articles/','/legal/','/en/legal/','/zh/legal/','/privacy/','/en/privacy/','/zh/privacy/',...[...uniqueArticleSlugs].flatMap(s=>[`/articles/${s}/`,`/en/articles/${s}/`,`/zh/articles/${s}/`])]);
for(const url of manifest.pages){
  const p=new URL(url).pathname;
  if(keptSource.has(p)){
    if(!fs.existsSync(fileFor(p)))errors.push(`Unmigrated source page: ${p}`);
  }else if(p.includes('/articles/') && fs.existsSync(fileFor(p))){
    errors.push(`Duplicate main-site article should 404: ${p}`);
  }
}
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
// Exercise the preserved mailto builder without opening a mail app or sending data.
const fields=new Map(Object.entries({hub:'Yiwu (Suxi)',dest:'Tehran West Customs (Gomrok Gharb)',hs:'850440',kg:'1000',cbm:'5',notes:'中文 & فارسی',contact:'',lithium:'yes'}));
let submit,invalid=0;
const form={addEventListener:(event,fn)=>{if(event==='submit')submit=fn;},reportValidity:()=>invalid++};
const context={document:{querySelector:()=>form},FormData:class{get(k){return fields.get(k);}},location:{href:''}};
vm.runInNewContext(fs.readFileSync(path.join(out,'assets/quote-form.js'),'utf8'),context);
submit({preventDefault(){}});
const mail=new URL(context.location.href);
assert.equal(mail.protocol,'mailto:');assert.equal(mail.pathname,'sales@khorgosirantruck.com');
assert.ok(mail.searchParams.get('body').includes('中文 & فارسی'));
assert.ok(mail.searchParams.get('body').includes('Gross weight kg: 1000'));
fields.delete('hs');context.location.href='';submit({preventDefault(){}});
assert.ok(new URL(context.location.href).searchParams.get('body').includes('HS code: (not given)'));
fields.delete('kg');context.location.href='';submit({preventDefault(){}});
assert.equal(invalid,1);assert.equal(context.location.href,'');
console.log(`PASS: ${report.length} content pages + Chinese alias; ${blocks} source content blocks retained; ${links} local links/assets/anchors checked; all language destinations valid.`);
console.log('PASS: quote mailto encoding, updated recipient and required-field guard; no old contacts in generated pages. No email sent.');
// Redesign contracts: locales, contact data, SEO, asset provenance and accessible forms.
for(const [route,d] of parsed){
 assert.equal(d.querySelectorAll('h1').length,1,`One H1: ${route}`);
 const ids=[...d.querySelectorAll('[id]')].map(e=>e.id);
 assert.equal(new Set(ids).size,ids.length,`Unique IDs: ${route}`);
 const entry=report.find(page=>page.route===route);
 assert.equal(d.querySelectorAll('script[src="/assets/posthog.js"]').length,1,`Analytics: ${route}`);
 if(route.endsWith('/privacy/')){
  const policy=d.querySelector('main').textContent;
  for(const term of [/PostHog/,/us\.i\.posthog\.com/,/cookies?|کوکی/i])assert.match(policy,term,route);
  assert.doesNotMatch(policy,/GoatCounter|欧盟|اتحادیهٔ اروپا|in the EU/);
 }
 assert.equal(d.querySelectorAll('link[rel=canonical]').length,1,route);
 const canonical=d.querySelector('link[rel=canonical]')?.getAttribute('href');
 if(entry.indexable){
  const suffix=route==='/zh.html'?'/':route.replace(/^\/(en|zh)\//,'/');
  const targets={fa:suffix,en:'/en'+suffix,'zh-Hans':suffix==='/'?'/zh.html':'/zh'+suffix,'x-default':suffix};
  assert.equal(d.querySelectorAll('link[hreflang]').length,4,route);
  for(const [lang,target] of Object.entries(targets)){
   const alternate=d.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
   assert.equal(alternate?.getAttribute('href'),parsed.get(target)?.querySelector('link[rel=canonical]')?.getAttribute('href'),`${lang} alternate: ${route}`);
  }
  assert.equal(canonical,(process.env.SITE_ORIGIN||'https://khorgosirantruck.com')+route,`Self-canonical: ${route}`);
  assert.equal(d.querySelector('meta[name=robots]'),null,`Indexable robots: ${route}`);
 }else{
  assert.equal(canonical,'https://chinairantrucks.com'+route,`Main-site canonical: ${route}`);
  assert.equal(d.querySelector('meta[name=robots]')?.getAttribute('content'),'noindex,follow',`Duplicate robots: ${route}`);
 }
 assert.equal(d.querySelectorAll('meta[property="og:image"]').length,1,route);
 assert.equal(d.querySelector('meta[name="twitter:image"]')?.getAttribute("content"),d.querySelector('meta[property="og:image"]').getAttribute("content"),route);
 assert.ok(d.querySelector('header img[src$="khorgos-logo-horizontal.svg"]'));
 for(const a of d.querySelectorAll('a[href^="https://wa.me/"]'))assert.equal(a.getAttribute('href').split('?')[0],'https://wa.me/8615876207182');
 for(const el of d.querySelectorAll('input:not([type=hidden]),select,textarea'))assert.ok(el.closest('label')||d.querySelector(`label[for="${el.id}"]`),`Form label: ${route}/${el.id}`);
 if(d.body.classList.contains('home')){
  assert.ok(d.querySelector('input[name=hs]:not([required])'),route);
  const hubs=[...d.querySelectorAll('select[name=hub] option')].slice(1);
  assert.equal(hubs.length,5);
  const prefix=entry.lang==='fa'?'':'/'+entry.lang;
  for(const hub of hubs){
   assert.ok(d.querySelector('#quote li').textContent.toLowerCase().includes(hub.textContent.toLowerCase()),route);
   for(const slug of ['quote-five-items','first-shipment-checklist','cbm-gross-weight','dogharoun-process-lessons-khorgos','khorgos-transit-directive-winter']){
    const guide=parsed.get(`${prefix}/articles/${slug}/`);
    assert.ok(guide.querySelector('main').textContent.toLowerCase().includes(hub.textContent.toLowerCase()),`${slug}: ${hub.textContent}`);
   }
  }
  assert.equal(d.querySelectorAll('.service-card').length,3);
  assert.equal(d.querySelectorAll('form[data-quote-form]').length,1);
  assert.equal(d.querySelector('form').getAttribute('action'),'mailto:sales@khorgosirantruck.com');
 }
}
// Structured data: one parseable Khorgos graph per indexable page, generated from visible content; none on noindex duplicates.
const site=process.env.SITE_ORIGIN||'https://khorgosirantruck.com';let ldPages=0;
const visible=e=>e.textContent.replace(/\s+/g,' ').trim();
for(const [route,d] of parsed){
 const blocks=[...d.querySelectorAll('script[type="application/ld+json"]')];
 if(!report.find(page=>page.route===route).indexable){assert.equal(blocks.length,0,`No JSON-LD on noindex duplicate: ${route}`);continue;}
 assert.equal(blocks.length,1,`One JSON-LD block: ${route}`);
 const raw=blocks[0].textContent,ld=JSON.parse(raw),graph=ld['@graph'],url=site+route;ldPages++;
 assert.equal(ld['@context'],'https://schema.org');
 assert.ok(!/chinairantrucks|\{\{|\$\{|TODO|to be completed|lorem|undefined|null|"":|\[\]/i.test(raw),`No legacy brand or placeholders in JSON-LD: ${route}`);
 for(const m of raw.matchAll(/"(https?:[^"]+)"/g))if(m[1]!=='https://schema.org'){assert.ok(m[1].startsWith(site+'/'),`JSON-LD URL on site: ${route} ${m[1]}`);const p=new URL(m[1]).pathname;assert.ok(fs.existsSync(fileFor(p)),`JSON-LD target exists: ${route} ${m[1]}`);}
 const byType=t=>graph.filter(x=>x['@type']===t);
 assert.equal(byType('Organization').length,1);assert.equal(byType('Organization')[0].name,'KHORGOS Iran Truck');assert.equal(byType('WebSite').length,1);
 const page=graph.find(x=>x['@id']===url+'#webpage');
 assert.ok(page&&page.url===d.querySelector('link[rel=canonical]').getAttribute('href'),`WebPage matches canonical: ${route}`);
 assert.equal(page.inLanguage,d.documentElement.lang,`JSON-LD language: ${route}`);
 assert.equal(page.description,d.querySelector('meta[name="description"]').getAttribute('content'),route);
 const faq=[...d.querySelectorAll('main .faq details')].map(e=>{const a=e.cloneNode(true);a.querySelector('summary').remove();return [visible(e.querySelector('summary')),visible(a)];});
 assert.equal(page['@type'],faq.length?'FAQPage':route.endsWith('/articles/')?'CollectionPage':'WebPage',`Page type: ${route}`);
 assert.deepEqual((page.mainEntity?.length?page.mainEntity:[]).map(q=>[q.name,q.acceptedAnswer.text]),faq,`FAQ mirrors visible Q&A: ${route}`);
 if(['/', '/en/', '/zh.html'].includes(route)){assert.equal(faq.length,3,`Khorgos FAQ: ${route}`);assert.ok(!page.breadcrumb);assert.equal(page.about['@id'],site+'/#organization');continue;}
 const crumbs=page.breadcrumb.itemListElement,trail=[...d.querySelectorAll('main .breadcrumbs a')];
 assert.deepEqual(crumbs.slice(0,trail.length).map(x=>[x.name,x.item]),trail.map(a=>[visible(a),site+a.getAttribute('href')]),`Breadcrumb mirrors visible trail: ${route}`);
 assert.equal(crumbs.at(-1).item,url);
 if(route.endsWith('/articles/')){
  const rows=[...d.querySelectorAll('main .waybill .way-row')];
  assert.equal(rows.length,uniqueArticleSlugs.size,`Journal lists indexable articles: ${route}`);
  assert.deepEqual(page.mainEntity.itemListElement.map(x=>x.url),rows.map(a=>site+a.getAttribute('href')));
  for(const x of page.mainEntity.itemListElement)assert.ok(report.find(p=>site+p.route===x.url)?.indexable,`ItemList links indexable page: ${x.url}`);
 }else if(route.includes('/articles/')){
  const [article]=byType('Article');
  assert.equal(article.headline,visible(d.querySelector('main h1')));
  assert.equal(article.datePublished,d.querySelector('main time[datetime]').getAttribute('datetime'));
  assert.equal(article.mainEntityOfPage['@id'],page['@id']);
  assert.equal(crumbs.length,3);
 }else{
  assert.equal(crumbs.length,2,`Policy breadcrumb: ${route}`);
  assert.ok(visible(d.querySelector('main')).includes(page.dateModified),`Visible last-updated date: ${route}`);
 }
}
assert.equal(ldPages,report.filter(p=>p.indexable).length);
console.log(`PASS: JSON-LD parsed on ${ldPages} indexable pages (Organization/WebSite/page types, FAQ, breadcrumbs, articles mirror visible content); none on ${report.length-ldPages} noindex duplicates.`);
const sitemap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
const llms=fs.readFileSync(path.join(out,'llms.txt'),'utf8');
for(const base of ['/articles/','/en/articles/','/zh/articles/']){
 for(const slug of ['xinjiang-ports','wuqia-irkeshtam']){
  const route=base+slug+'/';
  assert.ok(!fs.existsSync(fileFor(route))&&!sitemap.includes(route)&&!llms.includes(route),`Retired route: ${route}`);
 }
 for(const [source,target] of [['khorgos-vs-wuqia','from-khorgos'],['from-khorgos','khorgos-vs-wuqia']]){
  const route=base+source+'/';
  for(const slug of [target,'quote-five-items']){
   const href=base+slug+'/';
   assert.ok(parsed.get(route).querySelector(`main p:not(.post-links) a[href="${href}"]`),`Missing contextual link: ${route} to ${href}`);
  }
 }
}
for(const route of ['/','/articles/quote-five-items/','/articles/from-khorgos/']){
 const d=parsed.get(route);
 assert.match(d.title,/هزینه حمل/,route);
 assert.match(d.querySelector('meta[name=description]').getAttribute('content'),/خورگوس/,route);
 assert.match(d.querySelector('main h1').textContent,/هزینه حمل/,route);
 assert.ok(d.querySelector(route==='/'?'.hero-intro':'h1 + .post-lead'),route);
 assert.match(d.querySelector('main .faq summary').textContent,/هزینه حمل/,route);
}
assert.equal(fs.readFileSync(path.join(out,'robots.txt'),'utf8'),`User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
const expected=report.filter(p=>p.indexable).map(p=>site+p.route).sort();
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort(),expected);
assert.deepEqual([...llms.matchAll(/^- \[.+\]\((https:\/\/[^)]+)\)$/gm)].map(m=>m[1]).sort(),expected);
for(const {route,indexable} of report){
  const loc=`${process.env.SITE_ORIGIN||'https://khorgosirantruck.com'}${route}`;
  assert.equal(sitemap.includes(`<loc>${loc}</loc>`),indexable,`Sitemap boundary: ${route}`);
  if(indexable){
    const date=gitDate(path.join(root,'source',route,route.endsWith('/')?'index.html':''));
    const lastmod=date ? `<lastmod>${date}</lastmod>` : '';
    assert.ok(sitemap.includes(`<url><loc>${loc}</loc>${lastmod}</url>`),`Sitemap lastmod: ${route}`);
  }
}
assert.equal(parseHTML(fs.readFileSync(path.join(out,'404.html'),'utf8')).document.querySelector('meta[name=robots]')?.getAttribute('content'),'noindex');
const walkFiles=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walkFiles(path.join(dir,e.name)):[path.join(dir,e.name)]);
assert.ok(!walkFiles(out).some(p=>p.includes('source-boards')||p.includes('-ai.')));
const assetHashes=JSON.parse(fs.readFileSync(path.join(root,'assets/khorgos-sha256.json'),'utf8'));
for(const [relative,hash] of Object.entries(assetHashes))assert.equal(createHash('sha256').update(fs.readFileSync(path.join(out,'assets/khorgos',relative))).digest('hex'),hash,`Asset changed: ${relative}`);
console.log('PASS: unique IDs, one H1, localized SEO, form labels, original supplied asset bytes and no source boards in output.');
