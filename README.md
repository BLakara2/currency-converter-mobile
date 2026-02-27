# 💱 Currency Converter Mobile

Application mobile de conversion de devises en temps réel, construite avec **React Native** et **Expo**.

## ✨ Fonctionnalités

- Conversion entre 170+ devises dont le **MGA (Ariary malgache)** 🇲🇬
- Taux de change officiels mis à jour quotidiennement
- Interface dark mode
- Swap rapide entre les deux devises
- Accessible (labels, live regions)

## 🛠️ Stack

- [Expo](https://expo.dev) + Expo Router
- React Native
- [@react-native-picker/picker](https://github.com/react-native-picker/picker)
- [exchangerate-api.com](https://www.exchangerate-api.com) (API taux de change)

## 🚀 Démarrage

### Prérequis

- Node.js 20+
- pnpm
- Expo Go sur ton téléphone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installation
```bash
pnpm install
```

### Configuration
```bash
cp .env.example .env
```

Édite `.env` et ajoute ta clé API gratuite depuis [exchangerate-api.com](https://www.exchangerate-api.com) :
```
EXPO_PUBLIC_API_KEY=ta_cle_ici
```

### Lancer l'app
```bash
pnpm start
```

Scanne le QR code avec **Expo Go** sur ton téléphone.

## 📁 Structure
```
currency-converter-mobile/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx     ← layout onglets
│   │   └── index.tsx       ← page principale
│   └── _layout.tsx         ← layout racine
├── components/
│   └── CurrencyConverter.js
├── hooks/
│   └── useExchangeRates.js
├── .env.example
├── .npmrc
└── package.json
```

## 🔑 Clé API

La clé est stockée dans `.env` (jamais commitée sur Git).  
Plan gratuit = **1 500 requêtes/mois**, largement suffisant.

## 📄 Licence

MIT