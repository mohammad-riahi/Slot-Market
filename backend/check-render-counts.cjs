const { Client } = require("pg");

async function checkCounts() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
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

    console.log("Render database records:");
    console.log(result.rows[0]);
  } finally {
    await client.end();
  }
}

checkCounts().catch(console.error);