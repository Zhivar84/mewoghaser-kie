import { connect, migrate } from "./db.mts";

const db = connect();
try {
  await migrate(db);
  console.log("Migrations applied.");
} finally {
  await db.end();
}
