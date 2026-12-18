import { connect } from "./db.mts";

if (
  process.env.NODE_ENV === "production" ||
  process.env.ALLOW_SAMPLE_DATA !== "yes"
) {
  throw new Error(
    "Development only. Set ALLOW_SAMPLE_DATA=yes to insert fixtures.",
  );
}
const db = connect();
try {
  await db.begin(async (sql) => {
    const owner = "ce5fc827-f7f4-4a05-87fb-fb5648bcb594";
    await sql`INSERT INTO profiles VALUES (${owner},'دارچین',0,ARRAY['عینک'],true) ON CONFLICT DO NOTHING`;
    await sql`INSERT INTO posts (id,owner_id,profile_id,title,body,category,tags) VALUES
      ('6393965b-f385-4176-9add-379cc1f7af84',${owner},${owner},'قرارمون به هم خورد','قرار بود همدیگه رو ببینیم ولی دیر رسیدم.','دوراهی رابطه',ARRAY['قرار']),
      ('5d073c30-bff0-477a-ab7e-917f7726855d',${owner},null,'بگم یا نگم؟','می‌خوام به دوستم بگم دوستش دارم.','کراش','{}')
      ON CONFLICT DO NOTHING`;
  });
} finally {
  await db.end();
}
