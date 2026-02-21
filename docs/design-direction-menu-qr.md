# Direction design — Page client Menu QR

**Rôle** : designer web  
**Cible** : la page que voit le client quand il scanne le QR (menu restaurant, commande WhatsApp).  
**Ambition** : une interface qui respire la maîtrise — moderne, sobre, avec une vraie intention visuelle, sans effet « template étudiant » ni « généré par IA ».

---

## 1. Positionnement

On ne vise pas le gadget ni le démo. On vise l’outil de travail du restaurateur : l’image de son établissement. Le design doit donner confiance (propre, lisible, rapide) et une identité (cohérent, avec une personnalité assumée).

- **Contexte** : mobile d’abord, souvent en salle (lumière variable), usage court (choix + commande).
- **Ton** : sobre, accueillant, sans en faire trop. Pas de « wow » gratuit.
- **Référence mentale** : bon magazine ou bon site de réservation — clarté éditoriale + une touche d’atmosphère.

---

## 2. Ce qu’on évite (pour ne pas faire « IA » ou « étudiant »)

- **Palette générique** : dégradés violet/bleu, vert menthe partout, noir + blanc seul sans matière.
- **Tout arrondi** : pas de `rounded-2xl` sur chaque bloc ; on garde des angles pour structurer.
- **Ombres partout** : pas de `shadow-lg` systématique ; l’ombre sert à marquer la hiérarchie (ex. barre fixe, panier), pas à décorer.
- **Typo « default »** : éviter la seule Inter/Roboto/Geist sans contrepoint — une typo de caractère pour les titres ou le nom du resto change tout.
- **Icônes trop lisses** : style « UI kit » uniforme ; préférer un set cohérent mais avec un peu de personnalité (traits pas trop fins, pas trop « cute »).
- **Animations inutiles** : pas de fade-in partout ; les micro-interactions (bouton +/-, ouverture panier) doivent être courtes et utiles.
- **Surcharge** : pas de badges partout, pas de « Populaire » sur la moitié des plats ; un seul accent visuel fort suffit.

---

## 3. Ce qu’on assume (la touche artistique, moderne et classe)

### Une hiérarchie claire

- **Un seul titre fort** : le nom du restaurant (H1). Taille généreuse, graisse marquée, possiblement une typo avec caractère (sérif éditorial ou sans serif distinctif).
- **Catégories** : lisibles mais secondaires — pas en compétition avec le H1.
- **Prix** : toujours visibles, contrastés (couleur ou graisse), sans chercher à les cacher.

La page se lit en 2 secondes : où je suis, ce que je peux commander, combien ça coûte, comment je commande.

### Une palette restreinte avec un accent

- **Fond** : neutre chaud ou froid selon l’identité (ex. blanc cassé, gris très léger, ou fond sombre discret). Éviter le gris froid « admin ».
- **Texte** : noir / anthracite sur clair, ou clair sur sombre ; contraste suffisant pour l’accessibilité.
- **Un accent** : une seule couleur (ou une seule teinte) pour le CTA, les états actifs, éventuellement les prix. Pas trois couleurs d’accent.
- **Option** : un tout petit grain (texture légère, ou bord gauche coloré sur le header) pour donner de la matière sans bruit.

### Espace et rythme

- **Respirer** : marges et paddings généreux (16px minimum, plutôt 20–24 en zone de contenu). Les cartes produit ne se touchent pas visuellement.
- **Rythme vertical** : espacement cohérent entre sections (ex. 24 ou 32) ; entre les cartes, plus serré mais régulier (12–16).
- **Pas de surcharge** : une seule idée par bloc. Si un bloc a trop d’infos, le couper (ex. horaires dans un tooltip ou une ligne dédiée minimaliste).

### Typographie

- **Titres** : une police avec personnalité (sérif pour un côté « table », ou sans avec un peu de caractère). Taille confortable (22–26px pour le nom du resto).
- **Corps** : lisible sur mobile (16–18px pour le nom du produit), line-height confortable (1.4–1.5).
- **Prix** : même taille ou légèrement en évidence, graisse medium/bold.
- **Éviter** : trop de graisses différentes sur une même zone ; 2–3 niveaux max (titre, corps, accent).

### Composants avec intention

- **Header** : bandeau contenu, pas une bannière. Le nom du resto domine ; badges (Ouvert/Fermé, délai WhatsApp) discrets mais lisibles.
- **Barre sticky** : fine, propre. Nom court + recherche + panier. Pas de fond opaque lourd ; léger blur ou fond uni léger pour la séparation.
- **Chips catégories** : forme simple (pilule ou léger arrondi). Actif = fond accent ou bord + texte contrasté. Inactif = discret.
- **Cartes produit** : style « ligne » recommandé — nom, description courte, prix, contrôleur +/-. Thumbnail optionnelle, petite (60px), pas d’image énorme par défaut. État indisponible = grisé, lisible, pas dramatique.
- **Bottom bar** : un bloc, pas une « card » flottante. Total à gauche, CTA à droite. CTA = couleur d’accent, taille tactile (min 44px hauteur). Panier vide = bouton désactivé, texte explicite.

### Micro-interactions

- **+ / −** : feedback immédiat (couleur ou léger scale), pas d’animation longue.
- **Ouverture panier** : bottom sheet fluide (slide up), durée courte (200–300 ms). Pas de bounce excessif.
- **Scroll vers section** : après tap sur une catégorie, scroll lisse et prévisible.

Tout doit servir la lisibilité et la rapidité, pas « faire joli ».

### Détails qui font pro

- **Badge « Populaire »** : utilisé avec parcimonie (1–3 produits max par section), style discret (petit label, pas une bannière).
- **Ajout rapide** : tap sur la carte = +1 possible, avec un retour visuel court (ex. petit « +1 » ou check).
- **États** : loading = skeletons alignés sur la structure réelle (header + lignes de cartes). Erreur / vide = message court + CTA WhatsApp. Pas de illustrations génériques type « empty state » trop chargées.

---

## 4. Résumé en trois lignes

1. **Hiérarchie nette** : un titre fort (nom du resto), prix visibles, un CTA évident.
2. **Palette restreinte** : fond neutre, texte lisible, un seul accent pour les actions et l’état actif.
3. **Espace et typo** : marges généreuses, une typo de caractère pour les titres, pas de surcharge ni d’effets inutiles.

---

## 5. Livrable pour la suite

Cette direction doit guider l’implémentation de la page client (structure, styles, composants). Chaque écran ou composant peut être confronté à ce doc : est-ce que ça reste sobre, lisible, et avec une intention claire ? Si oui, on garde ; si ça verse dans le générique ou le superflu, on simplifie.
