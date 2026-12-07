# MealFinder

MealFinder is an INST377 group project that helps students find recipes using ingredients they already have. Search for a main ingredient, browse matching meals, and open a recipe to see its ingredients and cooking instructions. Recipe data comes from TheMealDB.

## Run locally

1. Install Node.js 26 or use the same Node.js version as the rest of the team.
2. Clone this repository and open the `MealFinder` folder in VS Code.
3. Open **Terminal → New Terminal** and run:

   ```powershell
   npm install
   node server.js
   ```

   If Windows PowerShell blocks `npm install`, run `npm.cmd install` instead.

4. Open http://localhost:3002/ in your browser.
5. Search for `chicken breast`, then click **View recipe** on a result.

Press **Ctrl + C** in the terminal to stop the server.

## Project status

- **Working:** Ingredient search, recipe cards, and recipe details.
- **In progress:** The SQLite backend can save, list, and remove favorites, including notes. The webpage controls still need to be connected and tested.
- **Planned:** About and Help pages.