const { Client } = require("pg");

(async () => {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();

    const result = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM "Company") AS companies,
        (SELECT COUNT(*) FROM "User") AS users
    `);

    console.log(result.rows);
  } finally {
    await client.end();
  }
})().catch(console.error);