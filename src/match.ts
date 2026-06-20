import pool from './db';
import { normalizeProduct } from './normalize';
import { embedText } from './embed';

interface MatchResult {
  id: number;
  name: string;
  description: string;
  category: string;
  similarity: number;
}

export async function matchProduct(queryText: string, topK = 5): Promise<MatchResult[]> {
  const normalized = await normalizeProduct(queryText);
  console.log(`\nNormalized query: ${normalized.name} [${normalized.category}]`);

  const textToEmbed = `${normalized.name}. ${normalized.description}`;
  const embedding = await embedText(textToEmbed);

  const result = await pool.query<MatchResult>(
    `SELECT id, name, description, category,
            1 - (embedding <=> $1::vector) AS similarity
     FROM products
     ORDER BY embedding <=> $1::vector
     LIMIT $2`,
    [JSON.stringify(embedding), topK]
  );

  return result.rows;
}

async function main() {
  const query = process.argv[2] ?? 'front brake pads for BMW';

  console.log(`Searching for: "${query}"`);
  const matches = await matchProduct(query);

  console.log('\nTop matches:');
  matches.forEach((m, i) => {
    console.log(`  ${i + 1}. [${m.category}] ${m.name}`);
    console.log(`     Similarity: ${(m.similarity * 100).toFixed(1)}%`);
    console.log(`     ${m.description.slice(0, 100)}...`);
  });

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
