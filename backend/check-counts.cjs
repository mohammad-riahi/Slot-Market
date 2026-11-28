const { Client } = require("pg");
const fs = require("fs");
const dotenv = require("dotenv");

const config = dotenv.parse(fs.readFileSync(".env"));

async function checkCounts() {
  const client = new Client({
    connectionString: config.DATABASE_URL,
  });

  try {
    await client.connect();

    const result = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM "Company") AS companies,
        (SELECT COUNT(*) FROM "User") AS users,
        (SELECT COUNT(*) FROM "Vessel") AS vessels,
        (SELECT COUNT(*) FROM "Voyage") AS voyages,
        (SELECT COUNT(*) FROM "SlotOffer") AS offers,
        (SELECT COUNT(*) FROM "Booking") AS bookings
    `);

    console.log("Local database records:");
    console.log(result.rows[0]);
  } finally {
    await client.end();
  }
}

checkCounts().catch(console.error);
