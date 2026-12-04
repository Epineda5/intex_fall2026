// Configure the PostgreSQL connection used by the application.

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const tls = require('tls');

const knex = require('knex')({
    client: 'pg',

    connection: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'src_app',
        port: Number(process.env.DB_PORT || 5432),

        ssl: process.env.DB_SSL === 'true'
            ? {
                rejectUnauthorized: true,

                ca: fs.readFileSync(
                    path.join(__dirname, 'rds-global-bundle.pem'),
                    'utf8'
                ),

                checkServerIdentity: (hostname, cert) =>
                    tls.checkServerIdentity(
                        process.env.DB_SSL_SERVERNAME || hostname,
                        cert
                    )
            }
            : false
    },

    pool: {
        min: 0,
        max: 10
    },

    acquireConnectionTimeout: 5000
});

module.exports = knex;
