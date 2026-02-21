Page client “Menu QR” — Spécifications UI/UX (mobile-first)

0) Principes (à respecter)
	•	Tout sur 1 page (pas de navigation compliquée)
	•	Lisible en 2 secondes (prix, nom produit, bouton commander)
	•	Pouce-friendly : boutons grands, CTA fixe en bas
	•	Performance : images optionnelles + lazy-load
	•	Pas de compte, pas d’inscription

⸻

1) Structure globale (layout)

A. Header (haut de page)
	•	Bandeau minimal (pas énorme)
	•	Contient :
	•	Nom du restaurant (H1)
	•	Badges petits : Ouvert / Fermé + “Temps de réponse WhatsApp ~ 5 min” (optionnel)
	•	Une ligne d’infos : 📍 Adresse · ⏰ Horaires
	•	2 actions (icônes ou boutons) :
	•	Appeler
	•	WhatsApp (ouvre chat direct sans commande)

Comportement “fermé” :
	•	Badge rouge “Fermé”
	•	CTA commander reste visible mais affiche un message : “Le restaurant est fermé, vous pouvez quand même envoyer une demande.”

⸻

B. Barre sticky (collée en haut au scroll)

Quand tu scroll, le header se réduit et laisse une barre sticky avec :
	•	Nom court du resto
	•	Recherche (loupe) en icône → ouvre un champ (ou champ direct)
	•	Panier (icône) avec nombre d’articles (ex: 3)

✅ Ça donne un effet “app moderne”.

⸻

C. Navigation catégories (sticky horizontal)

Juste sous la barre sticky :
	•	un scroll horizontal de chips : Burgers, Tacos, Boissons, Desserts
	•	chip active = fond + texte contrasté
	•	tap sur chip → scroll vers la section

Règle design :
	•	max 8–10 catégories visibles
	•	si trop, ça scroll horizontalement

⸻

D. Sections produits (core)

Pour chaque catégorie :
	•	Titre catégorie (H2) + option : mini description (“Servis avec frites”)
	•	Liste de cartes produits

⸻

E. Bottom bar (fixe en bas)

Barre fixe toujours visible :
	•	à gauche : Total (ex: “Total: 12,50€”)
	•	à droite : bouton principal “Commander sur WhatsApp”
	•	si panier vide : bouton désactivé + texte “Choisissez au moins 1 article”

✅ C’est le CTA principal.

⸻

2) Design des cartes produit (2 styles possibles)

Je te recommande Style A (hyper clean). Style B si beaucoup de photos.

Style A (recommandé) — Carte compacte moderne

Chaque produit est une ligne carte :
	•	Nom produit (gras)
	•	Description courte (1 ligne max, ellipsis)
	•	Prix bien visible à droite ou sous le nom
	•	À droite : contrôleur quantité

Contrôleur quantité :
	•	bouton - (cercle)
	•	quantité au centre
	•	bouton + (cercle)
	•	taille min 40x40px pour le pouce

Option “photo”
	•	une petite thumbnail carrée à gauche (60x60) si dispo
	•	sinon pas d’espace vide (important)

Option “Indisponible”
	•	carte grisée
	•	label Indisponible
	•	boutons +/– désactivés

⸻

Style B — Carte avec photo (plus “food”)
	•	grande image en haut (16:9)
	•	en dessous : nom + prix + description
	•	puis +/– en bas à droite

⚠️ plus lourd à charger, mais joli.

⸻

3) Panier : modal / bottom sheet

Quand on clique sur l’icône panier (ou sur le total), tu ouvres un bottom sheet (style iOS) :

Contenu :
	•	Liste des items (nom, quantité, prix)
	•	Bouton “Vider”
	•	Champ optionnel :
	•	Type : Sur place / À emporter / Livraison
	•	Adresse livraison (affiché seulement si Livraison)
	•	Note (“sans oignons”, etc.)
	•	Récap total
	•	Bouton “Commander WhatsApp” (même action)

✅ Très moderne, et ça garde l’utilisateur dans la même page.

⸻

4) WhatsApp message (format exact recommandé)

Le message doit être clair pour le restaurateur + éviter les erreurs.

Format :

Commande – {Nom du restaurant}
	•	Type : {À emporter | Livraison | Sur place}
	•	Nom : {optionnel}
	•	Tel : {optionnel}

Articles :
	•	2x Tacos Poulet — 12€
	•	1x Frites — 3€
	•	1x Coca — 2€

Total estimé : 17€

Adresse (si livraison) :
{adresse}

Note :
{note}

✅ Important : “Total estimé” (tu n’imposes pas le total exact, ils peuvent ajuster).

Lien WhatsApp :
https://wa.me/<numero>?text=<encoded_message>

⸻

5) États importants (UX states)

A. Loading
	•	Skeleton (barres grises) pour header + cartes
	•	pas de spinner au milieu (plus “app-like”)

B. Erreur / plus de menu
	•	message : “Menu indisponible. Demandez au restaurant.”
	•	bouton WhatsApp direct

C. Menu vide
	•	“Aucun produit pour le moment”
	•	WhatsApp direct

D. Hors connexion
	•	“Connexion faible, essayez de recharger”
	•	garder dernier menu en cache si possible (bonus)

⸻

6) Accessibilité et lisibilité (très important)
	•	tailles :
	•	H1 resto : 22–26
	•	catégories : 18–20
	•	produit : 16–18
	•	description : 13–14
	•	espaces :
	•	padding page : 16
	•	cartes : 12–14
	•	contraste élevé pour le prix + CTA

⸻

7) Détails “premium” qui font pro (faciles)
	•	Badge “Populaire” sur certains produits (flag dans DB)
	•	Tri : “Populaires” en haut (option)
	•	Ajout rapide : tap sur carte = +1
	•	Animation micro : quand +1 → petit “+1” qui monte (option)