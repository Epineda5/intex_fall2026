require('dotenv').config();

const knex = require('knex')({
    client: 'pg',

    connection: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'src_app',
        port: Number(process.env.DB_PORT || 5432)
    },

    pool: {
        min: 0,
        max: 10
    },

    acquireConnectionTimeout: 5000
});

module.exports = knex;