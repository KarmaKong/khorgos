# Khorgos / khorgosirantruck.com

This Amp project is the working copy of the live site. Preview here; production deploys from GitHub Pages on KarmaKong/khorgos.

## Remotes

- `origin` — Amp-hosted repo (this project)
- `github` — KarmaKong/khorgos (GitHub Pages source)

Pushing `main` to `github` runs `.github/workflows/pages.yml` and publishes the live domain.

## Commands

```sh
npm ci
npm run build    # writes dist/
npm run check    # required before production
```

Preview is declared in `.amp/services.yaml`. Run `amp orb services ensure` and use the printed portal URL. Do not tell anyone to open localhost.

Canonical origin is the live khorgosirantruck.com domain (`SITE_ORIGIN`). Do not change it unless the live domain changes.

## Edit the site

- Pages and copy: `source/` (fa `/`, en `/en/`, zh `/zh.html`)
- Layout, nav, quote form: `scripts/redesign.mjs`
- Build, routes, SEO: `scripts/build.mjs`
- Checks: `scripts/check.mjs`
- CSS / brand: `assets/`

Do not hand-edit `dist/`. After content or script changes, rebuild and run `npm run check`.

## Production

Ship commits, verifies `npm run build` and `npm run check`, pushes `origin/main`, then pushes the same commit to `github` `main`. Never force-push either remote. If `github/main` has diverged, stop and ask.

Live domain: `khorgosirantruck.com` (GitHub Pages, CNAME in repo). `www` CNAME → `karmakong.github.io` and 301s to apex. Apex A records are the four GitHub Pages IPv4 addresses. NS stays at GoDaddy (`ns63`/`ns64.domaincontrol.com`). Mail MX/SPF remain on the apex.

Checked 2026-09-26:

- HTTP homepage bytes match `dist/index.html` (108-page build).
- HTTPS works: `https://khorgosirantruck.com/` returns 200 with certificate verification passing (re-checked 2026-12-23). The Pages certificate is approved for `khorgosirantruck.com` and `www.khorgosirantruck.com` (expires 2027-02-24), and Enforce HTTPS is on.
- This GH token cannot PATCH Pages settings (403). Certificate retry is: GitHub → repo Settings → Pages → remove custom domain, save, add `khorgosirantruck.com` again. Apex has no AAAA records; add the four GitHub Pages IPv6 addresses if cert stays stuck.

## 跨站规则与定位

本站只做 Khorgos—哈萨克斯坦走廊专题（khorgosirantruck.com）。chinairantrucks.com（KarmaKong/aliboby）是主站；cargoirantruck.com（KarmaKong/cargo）保留独有目的地与转化内容。

三站不复制同一篇文章。跨站复用内容：复制页 `noindex,follow` 且 canonical 指向主站对应页；原创内容 self-canonical。只索引三语首页、文章索引、法律/隐私页与原创文章，其余复制页 noindex。

事实边界：不虚构价格、固定时效、评分、资质、保险承诺、车队规模或运营能力。时效、法规标注来源与核验日期。

发布流程：改完创建 PR，不自行合并；用户明确「发出去」后合并。origin（Amp）与 github 双 remote，推 github/main 即上线；两分支分歧时先对齐，不 force-push、不回退线上。
