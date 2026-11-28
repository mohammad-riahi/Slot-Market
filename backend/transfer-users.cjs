const { Client } = require("pg");
const fs = require("fs");
const dotenv = require("dotenv");

const localConfig = dotenv.parse(fs.readFileSync(".env"));

const localDb = new Client({
  connectionString: localConfig.DATABASE_URL,
});

const renderDb = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function transfer() {
  try {
    await localDb.connect();
    await renderDb.connect();

    const localUsers = await localDb.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.password,
        u."companyId",
        c.name AS "companyName",
        c.type AS "companyType"
      FROM "User" u
      JOIN "Company" c ON c.id = u."companyId"
      WHERE u.email IN ('feeder@test.com', 'agent@test.com')
      ORDER BY u.id
    `);

    if (localUsers.rows.length !== 2) {
      throw new Error("Expected two local users. Transfer stopped.");
    }

    const counts = await renderDb.query(`
      SELECT
        (SELECT COUNT(*) FROM "Company") AS companies,
        (SELECT COUNT(*) FROM "User") AS users
    `);

    if (
      Number(counts.rows[0].companies) !== 0 ||
      Number(counts.rows[0].users) !== 0
    ) {
      throw new Error("Render database is not empty. Transfer stopped.");
    }

    await renderDb.query("BEGIN");

    const companies = new Map();

    for (const user of localUsers.rows) {
      if (!companies.has(user.companyId)) {
        companies.set(user.companyId, {
          id: user.companyId,
          name: user.companyName,
          type: user.companyType,
        });
      }
    }

    for (const company of companies.values()) {
      await renderDb.query(
        `INSERT INTO "Company" (id, name, type) VALUES ($1, $2, $3)`,
        [company.id, company.name, company.type]
      );
    }

    for (const user of localUsers.rows) {
      await renderDb.query(
        `INSERT INTO "User" (id, name, email, password, "companyId")
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, user.name, user.email, user.password, user.companyId]
      );
    }

    await renderDb.query(`
      SELECT setval(
        pg_get_serial_sequence('"Company"', 'id'),
        (SELECT MAX(id) FROM "Company"),
        true
      )
    `);

    await renderDb.query(`
      SELECT setval(
        pg_get_serial_sequence('"User"', 'id'),
        (SELECT MAX(id) FROM "User"),
        true
      )
    `);

    await renderDb.query("COMMIT");

    console.log("Transfer completed successfully.");
    console.log("Companies transferred:", companies.size);
    console.log("Users transferred:", localUsers.rows.length);
  } catch (error) {
    try {
      await renderDb.query("ROLLBACK");
    } catch {}

    console.error("Transfer failed:", error.message);
  } finally {
    await localDb.end();
    await renderDb.end();
  }
}

transfer();