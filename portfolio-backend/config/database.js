// config/database.js
// ─────────────────────────────────────────────────────────────
//  Sequelize connection pool configuration for PostgreSQL.
//  All credentials come from environment variables — never
//  hardcode secrets in source code.
// ─────────────────────────────────────────────────────────────
'use strict';

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host:    process.env.DB_HOST || 'localhost',
    port:    parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',

    // Connection pool — keeps a small pool ready and reaps stale connections
    pool: {
      max:     10,
      min:     0,
      acquire: 30000,   // ms before "Unable to acquire connection" error
      idle:    10000,   // ms a connection can be idle before being released
    },

    // Show generated SQL in development only
    logging: process.env.NODE_ENV === 'development'
      ? (sql) => console.log('\x1b[36m[SQL]\x1b[0m', sql)
      : false,

    define: {
      // Use snake_case column names automatically
      underscored:    true,
      // Don't add updatedAt (we only need createdAt)
      updatedAt:      false,
      // Prevent Sequelize from pluralising table names
      freezeTableName: true,
    },
  }
);

module.exports = sequelize;
