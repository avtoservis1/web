# GoFix — veb-sayt (mijozlar uchun)

Statik sayt: build kerak emas. Native ES modullar ishlatiladi, shuning uchun
`index.html` ni to'g'ridan-to'g'ri (file://) emas, **server orqali** oching:

```bash
python -m http.server 8080   # keyin http://localhost:8080
```

GitHub Pages / istalgan statik hostingda o'zgarishsiz ishlaydi.

## Tuzilma

```
index.html            ilova qobig'i (menyu, yuqori panel, tablar, overlaylar)
assets/img/           bannerlar
css/
  base.css            dizayn tokenlari, reset
  layout.css          menyu, yuqori panel, kontent setkasi
  components.css      tugma, karta, forma, ro'yxat, modal, sheet, toast
  auth.css            ro'yxatdan o'tish / kirish oynasi
  home.css            bosh sahifa bloklari
  pages.css           alohida sahifalar (xarita, chat, AI, zapchastlar...)
  responsive.css      planshet va telefon moslashuvi (oxirida ulanadi)
js/
  main.js             kirish nuqtasi: qobiq, sahifalarni ro'yxatga olish, start
  config.js           API manzili, telefonlar, doimiylar
  core/               api, router (tarix + "orqaga"), state, ui, geo, maps,
                      data (kesh), activity (statistika), icons, format, dom
  auth/               session.js (sessiya), authModal.js (ro'yxatdan o'tish oynasi)
  components/         hero (bannerlar), ticker, rows, reviews, favorites
  pages/              har bir bo'lim alohida fayl
```

## Asosiy qoidalar

- Mehmon bosh sahifa va savol-javoblarni ko'radi. Istalgan xizmat/bo'lim
  bosilsa — ro'yxatdan o'tish oynasi ochiladi, kirgandan keyin o'sha amal davom etadi
  (`need(() => ...)` — `js/auth/authModal.js`).
- Har bir sahifa `enter(key, thunk, nav)` bilan boshlanadi: taymerlar/xaritalar
  tozalanadi va sahifa tarixga yoziladi (telefondagi "orqaga" ishlaydi).
