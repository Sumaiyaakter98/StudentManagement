import "dotenv/config";
import { AppDataSource } from "./config/dataSource.js";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

AppDataSource.initialize()
  .then(() => {
    console.log("PostgreSQL connected via TypeORM");
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((error: unknown) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });
