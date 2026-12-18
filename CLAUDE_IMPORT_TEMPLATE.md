# Darbo Žurnalas – JSON importo šablonas

Paversk čekių nuotraukas, darbo valandų užrašus ir pastabas į JSON, kurį galima įklijuoti į programėlės langą „Flytja inn“. Jei trūksta informacijos, pirma paklausk.

## Nauji įrašai

```json
{
  "efni": [
    {"dags": "2025-01-20", "heiti": "Weber flísalím 25kg", "magn": "1 poki", "verd": 4500}
  ],
  "vinna": [
    {"dags": "2025-01-20", "byrjun": "08:00", "lok": "17:00", "athugasemd": "Lagði flísar í baðherbergi"}
  ]
}
```

| Laukas | Reikšmė |
|--------|---------|
| `dags` | Data `YYYY-MM-DD` formatu |
| `heiti` | Medžiagos pavadinimas islandiškai arba kaip čekyje |
| `magn` | Kiekis su vienetais, pvz. `"25 m²"`, `"2 pokar"` |
| `verd` | Kaina ISK sveiku skaičiumi be skyriklių: `45000`, ne `45.000` |
| `byrjun`, `lok` | Darbo pradžia ir pabaiga 24 h formatu `HH:MM` |
| `stundir` | Valandos; nenurodžius skaičiuojamos iš `byrjun` ir `lok` |
| `athugasemd` | Pastaba apie darbą islandiškai, nebūtina |

Kelių dienų darbui kurk atskirą `vinna` įrašą kiekvienai dienai.

## Esamų įrašų taisymas

Elementas su `id` pataiso esamą atidaryto projekto įrašą: keičiami tik nurodyti laukai. `eyda` – ištrinamų įrašų ID sąrašas. Programėlė ID nerodo, juos galima rasti Firestore.

```json
{
  "efni": [
    {"id": "k3j9x2m1p", "dags": "2025-01-20", "magn": "6 pokar", "verd": 27000}
  ],
  "eyda": ["a8f2k1m0q", "z7c4n2b5r"]
}
```

- Jei bent vieno ID atidarytame projekte nėra, programėlė nieko neįrašo.
- Prieš įrašydama programėlė parodo, kiek įrašų bus pridėta (Bæta við), pakeista (Breyta) ir ištrinta (Eyða).
- Pakeitus `byrjun` ar `lok` be `stundir`, valandos perskaičiuojamos.
