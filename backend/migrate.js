import { connect, migrate } from "./db.js";
const db = connect();
try {
  await migrate(db);
  console.log("Migrations applied.");
} finally {
  await db.end();
}
