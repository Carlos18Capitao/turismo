import { BaseSchema } from '@adonisjs/lucid/schema'

/** Allow fractional Akz pricing (frontend uses step 0.01). */
export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      await db.rawQuery(`
        ALTER TABLE products
          ALTER COLUMN price TYPE DECIMAL(14, 2) USING price::numeric,
          ALTER COLUMN adult_price TYPE DECIMAL(14, 2) USING adult_price::numeric,
          ALTER COLUMN child_price TYPE DECIMAL(14, 2) USING child_price::numeric
      `)
      await db.rawQuery(`
        ALTER TABLE product_variants
          ALTER COLUMN price_modifier TYPE DECIMAL(14, 2) USING price_modifier::numeric,
          ALTER COLUMN adult_price TYPE DECIMAL(14, 2) USING adult_price::numeric,
          ALTER COLUMN child_price TYPE DECIMAL(14, 2) USING child_price::numeric
      `)
      await db.rawQuery(`
        ALTER TABLE seasonal_prices
          ALTER COLUMN price_modifier TYPE DECIMAL(14, 2) USING price_modifier::numeric
      `)
      await db.rawQuery(`
        ALTER TABLE promotional_prices
          ALTER COLUMN discount_value TYPE DECIMAL(14, 2) USING discount_value::numeric
      `)
    })
  }

  async down() {
    this.defer(async (db) => {
      await db.rawQuery(`
        ALTER TABLE products
          ALTER COLUMN price TYPE INTEGER USING ROUND(price)::integer,
          ALTER COLUMN adult_price TYPE INTEGER USING CASE WHEN adult_price IS NULL THEN NULL ELSE ROUND(adult_price)::integer END,
          ALTER COLUMN child_price TYPE INTEGER USING CASE WHEN child_price IS NULL THEN NULL ELSE ROUND(child_price)::integer END
      `)
      await db.rawQuery(`
        ALTER TABLE product_variants
          ALTER COLUMN price_modifier TYPE INTEGER USING ROUND(price_modifier)::integer,
          ALTER COLUMN adult_price TYPE INTEGER USING CASE WHEN adult_price IS NULL THEN NULL ELSE ROUND(adult_price)::integer END,
          ALTER COLUMN child_price TYPE INTEGER USING CASE WHEN child_price IS NULL THEN NULL ELSE ROUND(child_price)::integer END
      `)
      await db.rawQuery(`
        ALTER TABLE seasonal_prices
          ALTER COLUMN price_modifier TYPE INTEGER USING ROUND(price_modifier)::integer
      `)
      await db.rawQuery(`
        ALTER TABLE promotional_prices
          ALTER COLUMN discount_value TYPE INTEGER USING ROUND(discount_value)::integer
      `)
    })
  }
}
