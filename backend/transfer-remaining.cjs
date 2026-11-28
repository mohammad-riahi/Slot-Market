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

const tables = ["Vessel", "Voyage", "SlotOffer", "Booking"];

const quote = (value) => `"${value.replace(/"/g, '""')}"`;

async function transfer() {
  let transactionStarted = false;

  try {
    await localDb.connect();
    await renderDb.connect();

    const sourceData = {};

    for (const table of tables) {
      const result = await localDb.query(
        `SELECT * FROM public.${quote(table)} ORDER BY id`
      );

      sourceData[table] = result;
    }

    const expectedCounts = {
      Vessel: 2,
      Voyage: 4,
      SlotOffer: 4,
      Booking: 3,
    };

    for (const table of tables) {
      if (sourceData[table].rows.length !== expectedCounts[table]) {
        throw new Error(`Unexpected local record count in ${table}`);
      }
    }

    for (const table of tables) {
      const result = await renderDb.query(
        `SELECT COUNT(*) FROM public.${quote(table)}`
      );

      if (Number(result.rows[0].count) !== 0) {
        throw new Error(`Render table ${table} is not empty`);
      }
    }

    await renderDb.query("BEGIN");
    transactionStarted = true;

    for (const table of tables) {
      const result = sourceData[table];
      const columns = result.fields.map((field) => field.name);

      for (const row of result.rows) {
        const columnNames = columns.map(quote).join(", ");
        const placeholders = columns
          .map((_, index) => `$${index + 1}`)
          .join(", ");

        const values = columns.map((column) => row[column]);

        await renderDb.query(
          `INSERT INTO public.${quote(table)}
           (${columnNames})
           VALUES (${placeholders})`,
          values
        );
      }

      const sequence = await renderDb.query(
        "SELECT pg_get_serial_sequence($1, 'id') AS name",
        [`public."${table}"`]
      );

      if (sequence.rows[0].name) {
        await renderDb.query(
          "SELECT setval($1::regclass, $2, true)",
          [
            sequence.rows[0].name,
            result.rows[result.rows.length - 1].id,
          ]
        );
      }

      console.log(`${table}: ${result.rows.length} records prepared`);
    }

    await renderDb.query("COMMIT");
    transactionStarted = false;

    console.log("All remaining data transferred successfully.");
  } catch (error) {
    if (transactionStarted) {
      await renderDb.query("ROLLBACK");
    }

    console.error("Transfer failed:", error.message);
  } finally {
    await localDb.end();
    await renderDb.end();
  }
}

transfer();