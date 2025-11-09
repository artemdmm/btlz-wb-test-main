/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("warehouses", (table) => {
        table.increments("id").primary().unique();
        table.string("warehouseName");
        table.string("geoName");
        table.float("boxDeliveryBase");
        table.float("boxDeliveryCoefExpr");
        table.float("boxDeliveryLiter");
        table.float("boxDeliveryMarketplaceBase");
        table.float("boxDeliveryMarketplaceCoefExpr");
        table.float("boxDeliveryMarketplaceLiter");
        table.float("boxStorageBase");
        table.float("boxStorageCoefExpr");
        table.float("boxStorageLiter");
        table.integer("tariff_id").index().references("id").inTable("tariff_times");
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTableIfExists("warehouses");
}
