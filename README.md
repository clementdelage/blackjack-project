# 🎴 Jeu de Blackjack

Un jeu de Blackjack simple développé avec React et Vite.

## 🎮 Fonctionnalités

- Interface graphique moderne avec des cartes animées
- Règles classiques du Blackjack
- **Possibilité de jouer 1 à 4 mains simultanément**
- **Mécanique de Double** : Doubler la mise et tirer une seule carte
- **Mécanique de Split** : Séparer une paire en deux mains distinctes
- Indicateur visuel de la main active
- Compteur de mises et gains pour chaque main
- Le croupier tire automatiquement jusqu'à 17
- Score affiché en temps réel pour chaque main
- Détection automatique du Blackjack (21 avec 2 cartes)
- Messages d'état clairs pour chaque main
- Comptage automatique des victoires/défaites/égalités
- Limitation des splits (maximum 3 par partie)

## 🚀 Installation et Démarrage

Le projet est déjà installé. Pour lancer le jeu :

```bash
npm run dev
```

Le jeu sera accessible sur http://localhost:5173/

## 🎯 Comment Jouer

1. **Choisissez le nombre de mains** (1 à 4) que vous souhaitez jouer
2. Cliquez sur **"Démarrer la partie"**
3. Vous recevez 2 cartes pour chaque main et le croupier reçoit 2 cartes (une face cachée)
4. Les mains sont jouées une par une (la main active est mise en évidence)
5. Pour chaque main, choisissez :
   - **"Tirer"** pour recevoir une carte supplémentaire
   - **"Rester"** pour garder votre main actuelle et passer à la suivante
   - **"Double"** (uniquement avec 2 cartes) : Doubler la mise, tirer UNE seule carte et passer automatiquement
   - **"Split"** (uniquement avec une paire) : Séparer les cartes en 2 mains distinctes avec une mise égale pour chaque
6. Si une main dépasse 21, elle est automatiquement marquée comme perdue (Bust)
7. Si une main fait 21 avec 2 cartes (Blackjack), elle passe automatiquement
8. Après avoir joué toutes vos mains, le croupier révèle ses cartes et tire jusqu'à 17 minimum
9. Les résultats sont affichés pour chaque main avec le total des mises et gains
10. Vous pouvez **rejouer** avec le même nombre de mains ou **changer** le nombre de mains

### 📋 Règles du Double et Split

**Double (Doubler) :**
- Disponible uniquement avec exactement 2 cartes
- Double votre mise initiale
- Vous recevez une seule carte supplémentaire
- La main se termine automatiquement après

**Split (Séparer) :**
- Disponible uniquement avec une paire (deux cartes de même valeur : 2-2, K-K, A-A, etc.)
- Les figures valent toutes 10 (J-Q-K peuvent être splittées ensemble)
- Crée deux mains séparées avec la même mise chaque
- Chaque main reçoit une nouvelle carte
- Maximum 3 splits par partie
- Les mains issues d'un split sont marquées d'un badge "Split"

## 📁 Structure du Projet

```
projet-blackjack/
├── src/
│   ├── components/
│   │   ├── Card.jsx          # Composant carte individuelle
│   │   ├── Card.css          # Styles des cartes
│   │   ├── Hand.jsx          # Composant main (ensemble de cartes)
│   │   └── Hand.css          # Styles des mains
│   ├── utils/
│   │   └── deck.js           # Logique du jeu (deck, score, cartes)
│   ├── App.jsx               # Composant principal du jeu
│   ├── App.css               # Styles principaux
│   ├── index.css             # Styles globaux
│   └── main.jsx              # Point d'entrée
├── package.json
└── README.md
```

## 🛠️ Technologies Utilisées

- **React 19** - Bibliothèque UI
- **Vite 7** - Build tool et dev server
- **CSS3** - Styling avec gradients et animations

## 🎨 Caractéristiques Techniques

- Gestion d'état avec React Hooks (useState, useEffect)
- Calcul automatique du score avec gestion des As (1 ou 11)
- Mélange aléatoire du deck de cartes
- Logique de split avec gestion des paires (même valeur de carte)
- Système de mises multiples pour les doubles et splits
- Validation automatique des actions possibles (Double/Split désactivés si non applicable)
- Interface responsive
- Animations CSS au survol des cartes
- Badges visuels pour identifier les mains splittées et doublées

## 📝 Règles du Blackjack

- Les cartes 2-10 valent leur valeur nominale
- Les figures (Valet, Dame, Roi) valent 10 points
- L'As vaut 11 points (ou 1 si cela évite de dépasser 21)
- Le but est d'avoir un score plus proche de 21 que le croupier
- Si vous dépassez 21, vous perdez immédiatement
- Le croupier doit tirer jusqu'à avoir au moins 17

Bon jeu ! 🎰
