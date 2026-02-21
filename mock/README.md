# Données mock — structure type base de données

Ces JSON servent de source de données pour la page menu. Le format est pensé pour un futur passage en base (tables, champs cohérents). Pour changer les données, éditer les fichiers ci‑dessous ; pour brancher une vraie DB plus tard, adapter uniquement `app/menu/data.ts` (chargement depuis API/DB au lieu des imports JSON).

## Fichiers ( = “tables ”)

| Fichier           | Rôle |
|-------------------|------|
| `restaurant.json` | Un restaurant (ou un élément d’une table `restaurants`) : infos affichées en header + WhatsApp / tel. |
| `categories.json` | Liste des catégories du menu (Burgers, Tacos, …), avec `restaurantId` et `sortOrder`. |
| `products.json`   | Liste des produits, avec `categoryId`, `restaurantId`, prix, ingrédients, images, `sortOrder`. |

## Schéma des champs (pour la BDD plus tard)

- **restaurant** : `id`, `name`, `slug`, `phone`, `whatsappNumber`, `address`, `hours`, `isOpen`, `responseTimeMinutes`, `createdAt`, `updatedAt`
- **categories** : `id`, `restaurantId`, `label`, `sortOrder`
- **products** : `id`, `categoryId`, `restaurantId`, `name`, `description`, `price`, `isUnavailable`, `images` (array), `ingredients` (array), `sortOrder`

## Utilisation dans le code

Le module `app/menu/data.ts` importe ces JSON, les trie (catégories et produits par `sortOrder`), et expose :

- `restaurant`
- `categories`
- `products` (déjà mappés au type `Product` utilisé par l’UI)

Remplacer plus tard les imports dans `data.ts` par des appels API ou DB en conservant les mêmes exports et types.
