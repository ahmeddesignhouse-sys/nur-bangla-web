# Nur Bangla — Web App

Static web version of the Nur Bangla Android prayer app (Bangla Islamic prayer app:
64-district Namaz/Sahri/Iftar times, Quran, Hadith, Dua).

- **Live:** https://ahmeddesignhouse-sys.github.io/nur-bangla-web/
- **Hosting:** GitHub Pages (free, static site — no server, no API keys, no billing)
- **Languages:** Bangla / English / Hindi (default English, like the Android app)
- **Data:** reused from the Android app — 1,095 hadiths, 101 duas, 18 surahs + 1,095 ayahs,
  64 districts. Prayer times are calculated in-browser with the same algorithm as the
  Android app (Hanafi, makruh-safe boundaries). Hadith audio streams from the
  already-hosted GitHub Release files (hadith-audio-v1, with v2 fallback on 404).

## Tabs
1. **Prayer** — 64-district picker + GPS, today's Namaz times + Sahri/Iftar, Hijri date,
   makruh-safe current waqt, next-prayer countdown.
2. **Quran** — 18 surahs bundled in the app (Arabic + Bangla/English translation),
   daily Ayah with 1/3/5/Full passage, share.
3. **Hadith** — Library (7 books, topic search), Book Reader (translation only, no Arabic),
   audio Play per hadith (v1 → v2 fallback), daily Hadith, share.
4. **Dua** — Dua & Azkar by category, benefits first (heading → ফজিলত → অনুবাদ → উচ্চারণ → আরবি),
   when/how guidance, share.

## Run locally
Any static server, e.g. `python3 -m http.server` in this folder, then open http://localhost:8000/

## Backup
A ZIP of this site is kept in Google Drive (G:\My Drive\Nur-Bangla\) as Nur-Bangla-web-v1.zip.
