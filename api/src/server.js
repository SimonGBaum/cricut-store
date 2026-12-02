// Starts the API: takes the Express app from app.js and listens on PORT.
// Run by `npm run dev` (with auto-restart) and `npm start` (production).
// Settings come from api/.env, loaded by the --env-file flag in package.json.

import { app } from "./app.js";

const port = process.env.PORT || 3001;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
