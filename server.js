// Cats vs Dogs voting app - Node.js + Express + MongoDB
const express = require("express");
const { MongoClient } = require("mongodb");

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const VERSION = process.env.APP_VERSION || "1.0.0";

const app = express();
const client = new MongoClient(MONGO_URL);
let votes; // MongoDB collection

app.get("/", async (req, res) => {
  const docs = await votes.find().toArray();
  const count = (pet) => docs.find((d) => d._id === pet)?.count || 0;
  res.send(`<!DOCTYPE html><html><head><title>Cats vs Dogs</title>
  <style>body{font-family:Arial;text-align:center;padding:40px;background:#f4f6fb}
  .card{display:inline-block;background:#fff;padding:20px 40px;margin:10px;border-radius:10px;box-shadow:0 2px 6px #0002}
  button{font-size:18px;padding:8px 22px;background:#2563eb;color:#fff;border:0;border-radius:6px}</style></head>
  <body><h1>Cats vs Dogs</h1><p>Votes are stored in MongoDB</p>
  <div class="card"><h2>Cats</h2><p>${count("cats")}</p><form method="POST" action="/vote/cats"><button>Vote Cats</button></form></div>
  <div class="card"><h2>Dogs</h2><p>${count("dogs")}</p><form method="POST" action="/vote/dogs"><button>Vote Dogs</button></form></div>
  <p><b>Total votes: ${count("cats") + count("dogs")}</b></p>
  <p>Version ${VERSION}</p></body></html>`);
});

app.post("/vote/:pet", async (req, res) => {
  const pet = req.params.pet;
  if (["cats", "dogs"].includes(pet)) {
    await votes.updateOne({ _id: pet }, { $inc: { count: 1 } }, { upsert: true });
  }
  res.redirect("/");
});

app.get("/health", async (req, res) => {
  await client.db("admin").command({ ping: 1 });
  res.json({ status: "ok", database: "connected", version: VERSION });
});

async function start() {
  await client.connect();
  votes = client.db("catsdogs").collection("votes");
  app.listen(PORT, () => console.log(`Cats vs Dogs ${VERSION} listening on port ${PORT}`));
}

start().catch((err) => {
  console.error("Failed to start:", err.message);
  process.exit(1);
});
