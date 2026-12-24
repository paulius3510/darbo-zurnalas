# Technologijų sprendimai

Sprendimai, kurių priežasčių nematyti iš kodo. Šaltiniai tikrinti 2026-12-20.

## Firebase 13

`firebase` fiksuotas ties `~12.14.0`, kita versija – `~13.5.0`. Abu paketai keliami viena komanda, nes `@firebase/rules-unit-testing` 6 reikalauja `firebase` 13, o 5 – `firebase` 12:

```bash
npm install --min-release-age=7 "firebase@~13.5.0" "@firebase/rules-unit-testing@^6.0.0"
```

- **Nauda:** dešimt Auth pataisų, daugiausia telefonams – iššokantis langas Safari, netikėtas atsijungimas ([auth CHANGELOG](https://raw.githubusercontent.com/firebase/firebase-js-sdk/main/packages/auth/CHANGELOG.md)). 12.x pataisų nebegauna ([palaikymo politika](https://firebase.google.com/policies/changes-to-firebase/versioning-and-maintenance)).
- **Kaina:** apie 72 kB gzip didesnis rinkinys (išmatuota su 13.5.0). Augimas prasidėjo nuo 12.15.0, atsisakyti jo negalima ([#10424](https://github.com/firebase/firebase-js-sdk/issues/10424)).
- **13.3.0 ir 13.4.0 netinka:** atsijungęs naudotojas po perkrovimo vėl prijungiamas ([#10691](https://github.com/firebase/firebase-js-sdk/issues/10691)).
- **13.5.x neimti, kol atvira [#10826](https://github.com/firebase/firebase-js-sdk/issues/10826):** lėtame telefone prisijungimas nepavyksta su `DB_TIMEOUT`, jei įrašymas į IndexedDB trunka ilgiau nei 2,5 s.
- **Patikrinti po atnaujinimo:** prisijungimą, atsijungimą ir perkrovimą, paleidimą be ryšio telefone.

## Kas pasirinkta ir kodėl

| Sritis | Sprendimas | Priežastis |
|---|---|---|
| Naršyklės | Safari 16.4, Chrome 111, Firefox 128 | Riba, kurios reikalauja [Tailwind 4](https://tailwindcss.com/docs/upgrade-guide); senesnių nei iPhone 8 telefonų palaikyti nereikia |
| Service worker | Rankinis `public/sw.js` | `vite-plugin-pwa` [užšaldytas](https://github.com/vite-pwa/vite-plugin-pwa/issues/933), jo įpėdinis dar 0.0.x |
| Rinkinio skaidymas | Nedaromas | [Dydžio nemažina](https://rolldown.rs/in-depth/manual-code-splitting), padeda tik talpyklai |
| Diegimas | `gh-pages` iš kompiuterio | Veikia ir saugumo pranešimų neturi; GitHub Actions reikalautų į GitHub perkelti `VITE_FIREBASE_*` reikšmes |
| Priegloba | GitHub Pages | Pakeitus adresą, programą tektų įdiegti iš naujo, o išsiųstoms nuorodoms reikėtų nukreipimo |
| Prisijungimas | `signInWithPopup` | [Firebase rekomendacija](https://firebase.google.com/docs/auth/web/redirect-best-practices), kai programa laikoma ne Firebase Hosting |
| Duomenų įkėlimas | Visi rinkiniai prisijungus | Įvertis – apie 830 skaitymų per įkėlimą, nemokama riba – [50 000 per dieną](https://firebase.google.com/docs/firestore/quotas) |
| `npm audit` radiniai | Laukiama `firebase-tools` ir `firebase` leidimų | `overrides` priverstų naudoti autorių nepatvirtintas versijas |
| Naujos npm versijos | Diegiamos po 7 dienų (`--min-release-age=7`) | Kenkėjiškos versijos paprastai [pašalinamos per kelias valandas](https://github.blog/security/supply-chain-security/the-case-for-a-cooldown-why-dependabot-now-waits-before-issuing-version-updates/) |
