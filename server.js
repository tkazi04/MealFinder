const express = require("express");
const app = express();
const port = 3002;
const mealDbUrl = "https://www.themealdb.com/api/json/v1/1/";

async function getMeals(endpoint, value) {
  const url = new URL(endpoint, mealDbUrl);
  url.searchParams.set("i", value);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`TheMealDB returned HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.meals ?? [];
}

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: __dirname });
});

app.get("/api/meals", async (req, res) => {
  const ingredient = typeof req.query.ingredient === "string"
    ? req.query.ingredient.trim().toLowerCase().replace(/\s+/g, "_")
    : "";

  if (!ingredient) {
    return res.status(400).json({ error: "Enter a main ingredient." });
  }

  try {
    const meals = await getMeals("filter.php", ingredient);
    res.json({ meals });
  } catch (error) {
    console.error("Ingredient search failed:", error.message);
    res.status(502).json({ error: "Could not reach TheMealDB. Try again." });
  }
});

app.get("/api/meals/:id", async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: "Enter a valid meal ID." });
  }

  try {
    const [meal] = await getMeals("lookup.php", id);

    if (!meal) {
      return res.status(404).json({ error: "Recipe not found." });
    }

    res.json(meal);
  } catch (error) {
    console.error("Recipe lookup failed:", error.message);
    res.status(502).json({ error: "Could not reach TheMealDB. Try again." });
  }
});

app.listen(port, "localhost", (error) => {
  if (error) {
    console.error("MealFinder could not start:", error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`MealFinder is running at http://localhost:${port}`);
});