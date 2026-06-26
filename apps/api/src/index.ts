import app from "./app";
import { initSchema, seedDefaultCategories } from "./lib/db";

const PORT = parseInt(process.env.PORT ?? "4000", 10);

function start() {
  // Bootstrap DB schema + default categories on every start (idempotent)
  initSchema();
  seedDefaultCategories();
  console.log("✅ Database ready");

  app.listen(PORT, () => {
    console.log(`\n🚀 MarkNestt API → http://localhost:${PORT}`);
    console.log(`   Health:       http://localhost:${PORT}/health`);
    console.log(`   Resources:    http://localhost:${PORT}/resources`);
    console.log(`   Due now:      http://localhost:${PORT}/resources/due\n`);
  });

  process.on("SIGTERM", () => {
    console.log("Shutting down...");
    process.exit(0);
  });
  process.on("SIGINT", () => {
    console.log("Shutting down...");
    process.exit(0);
  });
}

start();
