import dotenv from "dotenv";
import { createApp } from "./app.js";
import { connectDb } from "./config/db.js";
import { ensureSeedData } from "./services/seedService.js";

dotenv.config();

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sonique-ai";
const clientUrl =
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  "http://localhost:5173";

await connectDb(mongoUri);
await ensureSeedData();

const app = createApp(clientUrl);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
