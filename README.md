# Darbo Žurnalas

Darbo valandų ir medžiagų apskaitos programėlė plytelių klojimo verslui: projektai, darbo valandos, medžiagos, sąskaita ir vieša jos nuoroda klientui. Veikia be interneto, ją galima įdiegti telefone. Sąsaja islandų kalba, sumos ISK.

**Produkcija:** https://paulius3510.github.io/darbo-zurnalas/

## Paleidimas

```bash
git clone https://github.com/paulius3510/darbo-zurnalas.git
cd darbo-zurnalas
npm install
cp .env.example .env    # reikšmės iš Firebase Console: Project settings → General → Your apps
npm run dev
```

Reikia Firebase projekto su įjungtu Google prisijungimu (Authentication) ir Firestore duomenų baze.

## Firestore taisyklės

Taisyklės diegiamos iš failo `firestore.rules` per Firebase CLI, į Firebase Console jų kopijuoti nereikia:

```bash
npx firebase login    # tik pirmą kartą
npm run test:rules    # testai su emuliatoriumi, reikia Java
npm run deploy:rules
```

Duomenis rašyti gali tik paskyra, kurios UID įrašytas taisyklių funkcijoje `ownerUid()`.

## Įrašų importas

Įrašus galima pridėti ir taisyti per langą „Flytja inn“. JSON formatas aprašytas `CLAUDE_IMPORT_TEMPLATE.md`.

## License

Private project - Paulius Grigaliunas
