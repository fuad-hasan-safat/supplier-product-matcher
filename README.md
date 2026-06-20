# supplier-matcher

An LLM-powered product matching pipeline for supplier catalogues. Raw product text is normalized by Claude, embedded by Google Gemini, stored in PostgreSQL with pgvector, and searched semantically.

## Stack

| Layer | Technology |
|---|---|
| LLM normalization | Claude Sonnet 4.6 (`@anthropic-ai/sdk`) |
| Embeddings | Google Gemini `text-embedding-004` (768 dims) |
| Vector DB | PostgreSQL + pgvector (`ivfflat` index) |
| Runtime | TypeScript + ts-node |

## Pipeline

```
Raw supplier text
      │
      ▼ Claude claude-sonnet-4-6
Normalized JSON  {name, description, category}
      │
      ▼ Gemini text-embedding-004
Float[768] vector
      │
      ▼ pg INSERT
products table  (name, description, category, embedding)
      │
      ▼ pgvector <=> cosine distance
Top-K matches
```

## Setup

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 15+ with the [pgvector](https://github.com/pgvector/pgvector) extension installed

```bash
# Install pgvector (Ubuntu/Debian)
sudo apt install postgresql-15-pgvector
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

Required variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `GEMINI_API_KEY` | Google AI Studio API key |

### 4. Run

```bash
# Create DB tables and indexes
npm run setup

# Seed 10 sample products (calls Claude + Gemini for each)
npm run seed

# Search for matching products (optional query argument)
npm run match
npm run match -- "rear disc brake for Audi"
npm run match -- "12V AGM stop-start battery"
```

## Project Structure

```
src/
├── db.ts         # PostgreSQL pool + setupDB() (creates table + ivfflat index)
├── normalize.ts  # Claude claude-sonnet-4-6 → structured JSON extraction
├── embed.ts      # Gemini text-embedding-004 → float[768]
├── seed.ts       # Processes 10 raw products through normalize → embed → insert
└── match.ts      # Accepts a query, embeds it, runs cosine similarity search
```

## How it works

**Normalization** (`normalize.ts`): Claude extracts `name`, `description`, and `category` from messy supplier text. This standardises inconsistent product listings before embedding.

**Embedding** (`embed.ts`): Gemini's `text-embedding-004` model converts the normalized text into a 768-dimensional vector that captures semantic meaning.

**Storage** (`db.ts`): Vectors are stored in a `vector(768)` column. The `ivfflat` index with cosine ops enables sub-linear approximate nearest-neighbour search at scale.

**Matching** (`match.ts`): A query string goes through the same normalize → embed pipeline, then pgvector's `<=>` cosine distance operator ranks all stored products by similarity.
