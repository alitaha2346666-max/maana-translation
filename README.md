# معنى · Maana

موقع صفحة واحدة لخدمة ترجمة بين العربية والإنجليزية: مستندات ونصوص أدبية، مراجعة وتحرير، ومراجعة تعريب.

A one-page site for an Arabic ↔ English translation service: documents and literary texts, proofreading and editing, and Arabic localization review.

## العربية

- الصفحة الرئيسية بالعربي (RTL) في `index.html`، والنسخة الإنجليزية في `en.html`.
- تسعير واضح: 10 دولار للخدمة الواحدة، وعرض إطلاق بخصم 70% على أول خدمة (3 دولار).
- التواصل من خلال الفورم في الصفحة، أو الإيميل والتليفون وفودافون كاش وLinkedIn.
- الموقع ثابت بالكامل: HTML وCSS وجافاسكريبت بسيط، من غير أي build أو أدوات.
- الخطوط مستضافة مع الموقع (IBM Plex Sans Arabic، رخصة SIL OFL)، والطلب الخارجي الوحيد هو سكربت تحليلات Rampify (من غير كوكيز).

## English

- Arabic page (RTL) at `index.html`, English page at `en.html`.
- Clear pricing: $10 per service, with a launch offer of 70% off the first service ($3).
- Contact through the form on the page, or by email, phone, Vodafone Cash or LinkedIn.
- Fully static: plain HTML, CSS and a small script. No build step, no framework.
- Fonts are self-hosted (IBM Plex Sans Arabic, SIL OFL), and the only third-party request is the cookie-free Rampify analytics script.

## Structure

```
index.html        Arabic page (RTL, default)
en.html           English page
assets/styles.css
assets/form.js    sends the request form
assets/fonts/     self-hosted IBM Plex Sans Arabic
assets/favicon.*  icons
sitemap.xml
robots.txt
```

## Notes

- The live site is served from Cloudflare Pages.
- No secrets, API keys or credentials belong in this repository.
