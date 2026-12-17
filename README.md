# Darbo Žurnalas

Darbo valandų ir medžiagų sekimo PWA aplikacija plytelių klojimo verslui.

## Live Demo

**Production:** https://paulius3510.github.io/darbo-zurnalas/

## Funkcionalumas

- Projektų valdymas (klientai, adresai, valandiniai įkainiai)
- Darbo valandų sekimas (data, pradžia, pabaiga, pastabos)
- Medžiagų sekimas (data, pavadinimas, kiekis, kaina)
- JSON importas: nauji įrašai ir esamų taisymas (šablonas Claude AI pagalbai: `CLAUDE_IMPORT_TEMPLATE.md`)
- Profesionalus Reikningur su išsamia informacija
- Public Invoice nuoroda klientui per `isPublic` jungiklį (dalintis per SMS/email)
- PWA support (veikia offline, galima įdiegti telefone)
- Google Auth prisijungimas
- Firebase Firestore duomenų saugojimas su offline palaikymu

## Tech Stack

- **Frontend:** React 19 + TypeScript
- **Styling:** TailwindCSS 4
- **Build:** Vite 8
- **Icons:** Lucide React
- **Auth:** Firebase Authentication (Google)
- **Database:** Firebase Firestore
- **Deployment:** GitHub Pages
- **Naršyklės:** Safari 16.4+, Chrome 111+, Firefox 128+ (iPhone 8 ir naujesni)

## Installation

```bash
git clone https://github.com/paulius3510/darbo-zurnalas.git
cd darbo-zurnalas
npm install
npm run dev
```

Pirmą kartą diegiant Firebase rules ar indexes — prisijunk prie Firebase CLI ir naudok deploy komandas:

```bash
npx firebase login
npm run deploy:rules
```

## Firebase Setup

1. Sukurti Firebase projektą: https://console.firebase.google.com
2. Įjungti Authentication (Google provider)
3. Sukurti Firestore Database
4. Nukopijuoti `.env.example` į `.env` ir užpildyti reikšmes iš Firebase
   Console (Project settings → General → Your apps).

5. Nustatyti Firestore security rules — failas `firestore.rules` deploy'inamas per Firebase CLI:

   ```bash
   npm run test:rules    # emuliatoriaus testai (reikia Java)
   npm run deploy:rules
   ```

   Nereikia kopijuoti rankomis į Firebase Console. Taisyklėse funkcija
   `ownerUid()` turi tavo Firebase Auth naudotojo UID — tik ši paskyra gali
   rašyti duomenis.

## PWA Installation

### Desktop:
1. Atidaryti https://paulius3510.github.io/darbo-zurnalas/
2. Chrome → Address bar → Install icon

### Android:
1. Atidaryti Chrome
2. Eiti į https://paulius3510.github.io/darbo-zurnalas/
3. Menu → "Add to Home screen"

## Projekto Struktūra

Failų paskirtis ir architektūra aprašyta `CLAUDE.md` (skyrius „Architecture“).

## Kalba ir Valiuta

- **Interface:** Islandų kalba (Verkefnaskrá, Vinnustundir, Efni)
- **Valiuta:** ISK (Islandijos kronos)

## License

Private project - Paulius Grigaliunas
