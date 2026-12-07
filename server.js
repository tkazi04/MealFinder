const express = require("express");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const port = 3002;
const mealDbUrl = "https://www.themealdb.com/api/json/v1/1/";
const db = new DatabaseSync(path.join(__dirname, "favorites.sqlite"));

app.use(express.json());

db.exec(`
  CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    image TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
  )
`);

const listFavorites = db.prepare(
  "SELECT id, name, image, notes FROM favorites ORDER BY name"
);
const saveFavorite = db.prepare(`
  INSERT INTO favorites (id, name, image, notes)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET notes = excluded.notes
`);
const removeFavorite = db.prepare("DELETE FROM favorites WHERE id = ?");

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
  } catch {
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
  } catch {
    res.status(502).json({ error: "Could not reach TheMealDB. Try again." });
  }
});

app.get("/api/favorites", (req, res) => {
  res.json({ favorites: listFavorites.all() });
});

app.post("/api/favorites", (req, res) => {
  const { id, name, image, notes = "" } = req.body ?? {};

  if (
    typeof id !== "string" || !/^\d+$/.test(id) ||
    typeof name !== "string" || !name.trim() ||
    typeof image !== "string" ||
    typeof notes !== "string" || notes.length > 1000
  ) {
    return res.status(400).json({ error: "Enter valid recipe details and notes." });
  }

  saveFavorite.run(id, name.trim(), image, notes.trim());
  res.json({ id, name: name.trim(), image, notes: notes.trim() });
});

app.delete("/api/favorites/:id", (req, res) => {
  removeFavorite.run(req.params.id);
  res.sendStatus(204);
});

app.listen(port, "localhost", (error) => {
  if (error) {
    console.error("MealFinder could not start:", error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`MealFinder is running at http://localhost:${port}`);
});