# Tests Unitaires Frontend

## 📋 Vue d'ensemble

Ce dossier contient les tests unitaires pour les pages et composants principaux du frontend :

- **MyReadings.test.tsx** - Tests pour la page "Mes Lectures" (12 tests)
- **BooksList.test.tsx** - Tests pour la recherche de livres (18 tests)
- **BookReader.test.tsx** - Tests pour la lecture d'un livre (18 tests)
- **SnakeGame.test.tsx** - Tests pour le mini-jeu Snake (20 tests)

**Total : 68 tests**

## 🚀 Exécution des tests

```bash
# Tous les tests
npm test

# Tests spécifiques
npm test -- src/tests/pages/MyReadings.test.tsx
npm test -- src/tests/pages/BooksList.test.tsx
npm test -- src/tests/pages/BookReader.test.tsx
npm test -- src/tests/components/games/SnakeGame.test.tsx

# Avec couverture de code
npm run test:coverage

# Mode watch (développement)
npm run test:watch
```

## 📝 Tests par Fichier

### 1. MyReadings.test.tsx (Page "Mes Lectures")

**Fonctionnalités testées :**
- ✅ Affichage de l'état de chargement
- ✅ Récupération et affichage des lectures utilisateur
- ✅ Affichage des collections avec genres
- ✅ Filtrage des lectures par terme de recherche
- ✅ Filtrage par nom de collection
- ✅ Navigation vers le lecteur de livre (Continue)
- ✅ Affichage "Read Again" pour les livres complétés
- ✅ Modal de confirmation de redémarrage
- ✅ Confirmation et navigation vers page 1
- ✅ État vide (aucune lecture)
- ✅ Gestion d'erreurs réseau
- ✅ Barres de progression (bleue/verte)

**Scénarios clés :**
- Continuer une lecture en cours
- Redémarrer un livre terminé
- Recherche multi-critères (titre, auteur, collection, genre)
- Distinction visuelle entre livres en cours et terminés

### 2. BooksList.test.tsx (Recherche de Livres)

**Fonctionnalités testées :**
- ✅ Affichage de l'état de chargement
- ✅ Récupération de la bibliothèque
- ✅ Affichage des collections avec genres
- ✅ Filtrage par titre de livre
- ✅ Filtrage par nom d'auteur
- ✅ Filtrage par genre
- ✅ Clic sur livre et démarrage de lecture
- ✅ Modal de reprise (Resume Session)
- ✅ Continuation depuis la page sauvegardée
- ✅ Redémarrage depuis page 1
- ✅ Section "Discover All"
- ✅ Affichage des âges recommandés
- ✅ Gestion d'erreurs réseau
- ✅ Navigation vers Dashboard
- ✅ Navigation vers Ladder XP

**Scénarios clés :**
- Premier démarrage d'un livre
- Reprise d'une lecture en cours
- Redémarrage complet d'un livre
- Recherche avancée par collections/genres

### 3. BookReader.test.tsx (Lecture de Livre)

**Fonctionnalités testées :**
- ✅ Affichage de l'état de chargement
- ✅ Récupération et affichage du contenu de page
- ✅ Affichage du numéro de page
- ✅ Affichage des choix avec XP
- ✅ Navigation vers page suivante via choix
- ✅ Affichage de fin d'histoire
- ✅ Boutons Restart et Back à la fin
- ✅ Redémarrage de l'histoire depuis page 1
- ✅ Affichage du jeu Snake
- ✅ Complétion de jeu et modal de victoire
- ✅ Continuation de l'histoire après jeu
- ✅ Rejouer un mini-jeu
- ✅ Skip un mini-jeu
- ✅ Bouton Exit
- ✅ Gestion d'erreurs de chargement
- ✅ Message "Complete or skip game"

**Scénarios clés :**
- Lecture linéaire avec choix
- Intégration des mini-jeux
- Sauvegarde automatique de progression
- Fin d'histoire et options de relecture

### 4. SnakeGame.test.tsx (Mini-jeu Snake)

**Fonctionnalités testées :**
- ✅ Rendu du jeu
- ✅ Affichage score et XP initiaux
- ✅ Instructions clavier (desktop)
- ✅ Bouton Skip
- ✅ Callback onSkip
- ✅ Démarrage du jeu via touche fléchée
- ✅ Changement de direction
- ✅ Prévention mouvement opposé
- ✅ Bouton Replay après Game Over
- ✅ Affichage du score après manger pomme
- ✅ Callback onComplete avec XP
- ✅ Reset du jeu après Replay
- ✅ Contrôles tactiles mobiles
- ✅ Changement direction via boutons tactiles
- ✅ Désactivation boutons après Game Over
- ✅ Affichage score final
- ✅ Calcul correct des XP (1 XP/pomme)

**Scénarios clés :**
- Gameplay complet (démarrage → Game Over)
- Responsive mobile/desktop
- Gestion des scores et récompenses XP
- Rejouabilité

## 🔧 Configuration

### vitest.config.ts
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
})
```

### setup.ts
Inclut les mocks pour :
- `matchMedia` (tests responsive)
- `IntersectionObserver` (scroll infini)
- `window.alert`
- Nettoyage automatique après chaque test

## 🐛 Problèmes Connus et Solutions

### 1. Warning "act(...)"
**Problème :** Mise à jour d'état React hors de `act()`

**Solution :** Les tests utilisent `waitFor()` de `@testing-library/react` pour gérer les mises à jour asynchrones.

### 2. Multiple éléments avec même texte
**Problème :** `getByText()` trouve plusieurs éléments

**Solution :** Utiliser `getAllByText()[0]` ou des sélecteurs plus spécifiques.

### 3. Tests de jeu temporisés
**Problème :** Le Snake Game utilise des timers

**Solution :** Les tests utilisent `vi.useFakeTimers()` et `vi.advanceTimersByTime()`.

## 📊 Couverture de Code

Les tests couvrent :
- **Pages** : MyReadings, BooksList, BookReader
- **Composants** : SnakeGame (+ structure pour TicTacToe, Memory)
- **Hooks** : useAuth (mocked)
- **Navigation** : react-router-dom
- **API** : fetch calls avec mocks

### Zones non couvertes (à ajouter) :
- TicTacToeGame tests
- MemoryGame tests
- Tests d'intégration end-to-end
- Tests de performance

## 🔍 Bonnes Pratiques

1. **Isolation** : Chaque test est indépendant
2. **Mocks** : fetch, hooks, navigation sont mockés
3. **Cleanup** : Nettoyage automatique après chaque test
4. **Assertions** : Utilisation de jest-dom matchers
5. **Async** : Gestion correcte avec waitFor()

## 📚 Ressources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest DOM](https://github.com/testing-library/jest-dom)

## 🎯 Prochaines Étapes

1. Corriger les tests qui échouent (act warnings)
2. Ajouter tests pour TicTacToeGame
3. Ajouter tests pour MemoryGame
4. Augmenter la couverture de code > 80%
5. Ajouter tests d'intégration
6. Configurer CI/CD pour exécution automatique
