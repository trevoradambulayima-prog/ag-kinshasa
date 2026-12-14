# Algorithme génétique : le plus court circuit des communes de Kinshasa

Démo interactive d'un **algorithme génétique** qui résout le **problème du voyageur de commerce (TSP)** sur les 24 communes de Kinshasa. On voit le circuit raccourcir en direct, génération après génération.

*Interactive genetic algorithm demo solving the Travelling Salesman Problem on the 24 communes of Kinshasa (DRC).*

## Fonctionnalités

- Carte des communes avec le meilleur circuit tracé en temps réel
- Réglages en direct : taille de la population, taux de mutation, taille du tournoi, vitesse
- Statistiques : génération, meilleure distance (km), amélioration en %, détection de stagnation
- Courbe d'évolution de la meilleure distance
- Option pour inclure ou exclure les communes de l'Est (N'sele, Maluku)
- JavaScript pur, sans bibliothèque ni serveur

## Lancer le projet

Ouvrez simplement `index.html` dans un navigateur. Aucune installation n'est nécessaire.

## Structure

```
├── index.html     Page et contrôles
├── style.css      Styles (thème clair et sombre)
├── ag.js          Moteur génétique, indépendant de l'affichage
├── communes.js    Les 24 communes et leurs coordonnées
└── app.js         Carte, graphique, statistiques et événements
```

## Le moteur génétique (`ag.js`)

| Étape | Méthode |
|---|---|
| Chromosome | Permutation des communes (ordre de visite) |
| Fitness | Longueur totale du circuit, retour au départ compris (Haversine) |
| Sélection | Tournoi |
| Croisement | Croisement d'ordre (OX), sans doublon |
| Mutation | Inversion d'un segment (type 2-opt) et échange de deux villes |
| Élitisme | Les 2 meilleurs passent à la génération suivante |

La classe `AG` ne reçoit qu'une matrice de distances. Elle peut donc être réutilisée pour d'autres problèmes de tournée, par exemple l'optimisation des livraisons, dans le navigateur comme avec Node.js :

```js
const AG = require('./ag.js');
const ag = new AG(D, { taille: 150, mutation: 0.03, tournoi: 5, elite: 2 });
for (let i = 0; i < 1000; i++) ag.etape();
console.log(ag.meilleur.t, ag.meilleur.d); // meilleur ordre et sa longueur
```

## Remarques

Les coordonnées sont celles du centre approximatif de chaque commune, et les distances sont à vol d'oiseau.

## Auteur

**Trevor Adam Bulayima**, ingénieur en intelligence artificielle et réseaux informatiques
GitHub : [trevoradambulayima-prog](https://github.com/trevoradambulayima-prog) · LinkedIn : [Trevor Adam Bulayima](https://www.linkedin.com/in/trevor-adam-bulayima-0730473b0/)
