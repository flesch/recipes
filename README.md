# Recipes

[Add a recipe](https://github.com/flesch/recipes/new/main?filename=recipe-name.md&value=%23%20Recipe%20name%0A%0ACategory%3A%20Dinner%20%20%0AMinutes%3A%2030%20%20%0AYield%3A%204%20servings%0A%0A%23%23%20Ingredients%0A%0A-%201%20cup%20rice%0A-%202%20cups%20water%0A%0A%23%23%20Directions%0A%0A1.%20Rinse%20the%20rice.%0A2.%20Cook%20until%20tender.%0A) · [Publishing history](https://github.com/flesch/recipes/actions/workflows/pages.yml)

## Add or edit

1. Open **Add a recipe** above, or open an existing recipe and tap the pencil.
2. Replace `recipe-name.md` with a unique name like `apple-pie.md`. Keep recipes in the repository root. Use lowercase letters, numbers and hyphens. The filename determines the bookmark link.
3. Fill in the template. Category, Minutes and Yield are optional. Use whole minutes. Add a new category simply by using it.
4. Commit to `main` or merge a pull request. GitHub Actions rebuilds the site. Check the publishing history for errors.

For a photo, upload a matching file like `images/apple-pie.jpg`. WebP, JPG, JPEG and PNG are supported with lowercase extensions. Without a photo the recipe shows its initial. The six starting images are AI illustrations.

## Markdown format

```md
# Recipe name

Category: Dinner
Minutes: 30
Yield: 4 servings

## Ingredients

- 1 cup rice
- 2 cups water

## Directions

1. Rinse the rice.
2. Cook until tender.
```

Write one ingredient per bullet and one step per line. Use `### Filling` to group ingredients and a final `## Notes` for tips. Use plain text inside each entry. The builder reads this small Markdown format, without rendering arbitrary HTML.

## Build and publish

Use Node 24. Run `node --test && node build.mjs` followed by `python3 -m http.server 8000 --directory dist`. Open http://localhost:8000. No package installation is required.

Choose **Settings → Pages → Source → GitHub Actions** once. Only main deploys. Run **Actions → Recipe Pages → Run workflow** to publish manually. The build copies only the static site, generated recipe data and matching photos. Saved recipes stay in the current browser.
