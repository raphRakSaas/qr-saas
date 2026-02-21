Recherche dans le menu
La loupe de la barre sticky ne fait rien. Prévu dans la spec : ouvrir un champ (ou afficher un champ) pour filtrer les produits par nom.
Message quand le resto est fermé
La spec dit : le CTA reste visible mais affiche « Le restaurant est fermé, vous pouvez quand même envoyer une demande ». Aujourd’hui on a seulement le badge « Fermé », pas ce message sur le bouton / la barre.
États de chargement
Skeleton (barres grises) pour header + cartes pendant le chargement, sans spinner au centre.
État erreur / menu indisponible
Message du type « Menu indisponible. Demandez au restaurant. » + bouton WhatsApp direct (quand les données ne chargent pas ou qu’il n’y a pas de menu).
État menu vide
« Aucun produit pour le moment » + lien/CTA WhatsApp.
Hors connexion
« Connexion faible, essayez de recharger » et, en bonus, garder le dernier menu en cache.
Ajout rapide (tap sur la carte)
Spec §7 : un tap sur la carte produit = +1, avec un petit retour visuel (ex. « +1 » ou check). Actuellement seul le bouton + ajoute.
Scroll spy sur les catégories
Quand l’utilisateur scroll à la main, la catégorie visible (section à l’écran) n’est pas reflétée dans les chips. Mettre à jour le chip actif en fonction du scroll améliore la cohérence avec la spec (navigation claire).
Idées en plus de la spec (cohérent avec ce que tu as)
Badge « Populaire »
Tu as déjà « À la une » et « Promo ». Un flag isPopular en mock + petit badge « Populaire » sur certaines cartes (1–3 par section) comme dans la spec §7.
Persistance du panier
Sauvegarder le panier dans localStorage (ou sessionStorage) pour qu’un rechargement ou une fermeture d’onglet ne le vide pas.
Animation « +1 »
Spec §7 (optionnel) : à l’ajout d’un article, petite animation type « +1 » qui monte ou check, pour confirmer l’ajout.
Allergènes
Champ optionnel par produit (ex. allergens: string[] dans le mock) affiché sur la fiche détail (et éventuellement en petit sur la carte), utile pour la confiance et la conformité.
Partage du menu
Bouton « Partager » (ou « Copier le lien » / « Envoyer le lien ») pour partager l’URL du menu (QR ou lien direct).
