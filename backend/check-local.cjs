const { Client } = require("pg");
const fs = require("fs");
const dotenv = require("dotenv");

const config = dotenv.parse(fs.readFileSync(".env"));

(async () => {
  const client = new Client({
    connectionString: config.DATABASE_URL
  });

  try {
    await client.connect();

    const result = await client.query(`
      SELECT u.id, u.email, u."companyId", c.name, c.type
      FROM "User" u
      JOIN "Company" c ON c.id = u."companyId"
      ORDER BY u.id
    `);

    console.log(result.rows);
  } finally {
    await client.end();
  }
})().catch(console.error);