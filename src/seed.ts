import pool, { setupDB } from './db';
import { normalizeProduct } from './normalize';
import { embedText } from './embed';

const rawProducts = [
  'SKF 6205-2RS Deep Groove Ball Bearing, 25mm bore, 52mm OD, single row, rubber sealed both sides, suitable for electric motors and pumps',
  'Bosch BP956 Front Brake Pads Set for BMW 3 Series, low-dust ceramic compound, OEM quality, includes wear indicator',
  'Varta Blue Dynamic E11 Car Battery 12V 74Ah 680A, maintenance-free, suitable for mid-size vehicles',
  'Osram Night Breaker 200 H7 Halogen Bulb Twin Pack, 200% more light, 2600K, DOT/ECE approved',
  'Bosch F00E261888 Starter Motor 12V 1.4kW for Ford Focus 1.6L, OEM replacement, remanufactured',
  'Sevcon Gen4 Size 4 Motor Controller 48V 450A, CAN bus programmable, for industrial electric vehicles',
  'Continental ContiSportContact 5 225/45R17 91W Summer Tyre, run-flat technology, EU label A/A',
  'TRW GDB1535 Rear Brake Disc Set 300mm vented, compatible with Audi A4 B8 2008-2015',
  'Exide EK800 AGM Battery 12V 80Ah 800A, stop-start compatible, VRLA technology',
  'Philips X-tremeVision G-force H4 60/55W Halogen Headlight Bulb, 130% more light on road',
];

async function seed() {
  await setupDB();

  for (const raw of rawProducts) {
    console.log(`\nProcessing: ${raw.slice(0, 60)}...`);

    const normalized = await normalizeProduct(raw);
    console.log(`  Normalized: ${normalized.name} [${normalized.category}]`);

    const textToEmbed = `${normalized.name}. ${normalized.description}`;
    const embedding = await embedText(textToEmbed);
    console.log(`  Embedded: ${embedding.length} dimensions`);

    await pool.query(
      `INSERT INTO products (name, description, category, embedding)
       VALUES ($1, $2, $3, $4)`,
      [normalized.name, normalized.description, normalized.category, JSON.stringify(embedding)]
    );
    console.log('  Saved to database.');
  }

  console.log('\nSeeding complete.');
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
