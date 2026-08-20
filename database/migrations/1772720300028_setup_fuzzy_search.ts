import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  // Extensions and functional indexes cannot run inside a transaction
  disableTransactions = true

  async up() {
    // Trigram similarity — similarity(), word_similarity() and % operator
    await this.db.rawQuery(`CREATE EXTENSION IF NOT EXISTS pg_trgm`)

    // Accent normalization — unaccent()
    await this.db.rawQuery(`CREATE EXTENSION IF NOT EXISTS unaccent`)

    // Immutable wrapper required for functional indexes (unaccent is STABLE, not IMMUTABLE)
    await this.db.rawQuery(`
      CREATE OR REPLACE FUNCTION unaccent_immutable(text)
      RETURNS text AS $$
        SELECT unaccent($1)
      $$ LANGUAGE sql IMMUTABLE PARALLEL SAFE
    `)
  }

  async down() {
    await this.db.rawQuery(`DROP FUNCTION IF EXISTS unaccent_immutable(text)`)
    // Extensions are shared resources — intentionally not dropped on rollback
  }
}
