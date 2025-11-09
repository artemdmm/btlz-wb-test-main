/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("tariff_times", (table) => {
        table.increments("id").primary().unique();
        table.date("watchDate").notNullable();
        table.date("dtNextBox");
        table.date("dtTillMax");
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTableIfExists("tariff_times");
}
