import { app } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { bootstrapAdmin } from "./services/adminBootstrap.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await bootstrapAdmin();


  app.get("/", (req, res) => {
    res.send("Welcome to the Task Distribution API!");
  });

  app.listen(env.PORT, () => {
    console.log(`API running on http://localhost:${env.PORT}`);
  });
};

void startServer().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
  }

  process.exit(1);
});
