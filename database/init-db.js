/**
 * Automated Database Initialization Script
 * Connects to MySQL, creates database, executes schema.sql and seed.sql
 */

const fs = require('fs');
const path = require('path');

// Allow resolving modules from backend/node_modules
module.paths.push(path.join(__dirname, '..', 'backend', 'node_modules'));

const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', 'backend', '.env') });

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT, 10) || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
const DB_NAME = process.env.DB_NAME || 'library_management';

async function initializeDatabase() {
  console.log('====================================================');
  console.log('🔄 Initializing Library Management Database...');
  console.log(`📡 Connecting to MySQL Server at ${DB_HOST}:${DB_PORT} as '${DB_USER}'...`);
  console.log('====================================================');

  let connection;

  try {
    // 1. Connect without database selected to create database if not exists
    connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      multipleStatements: true,
    });

    console.log('✅ Connected to MySQL server successfully.');

    // 2. Create database
    console.log(`📦 Ensuring database '${DB_NAME}' exists...`);
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await connection.query(`USE \`${DB_NAME}\`;`);
    console.log(`✅ Selected database '${DB_NAME}'.`);

    // 3. Read and execute schema.sql
    console.log('📄 Executing database schema (schema.sql)...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await connection.query(schemaSql);
    console.log('✅ Database schema and tables created successfully.');

    // 4. Read and execute seed.sql
    console.log('🌱 Executing sample seed data (seed.sql)...');
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await connection.query(seedSql);
    console.log('✅ Sample data seeded successfully (55+ books, 22 members, 10 categories, transactions).');

    console.log('====================================================');
    console.log('🎉 Database initialization completed successfully!');
    console.log('====================================================');
  } catch (error) {
    console.error('❌ Database initialization error:');
    console.error(error.message);
    console.log('\n💡 Tip: You can adjust DB_USER and DB_PASSWORD in backend/.env to match your local MySQL credentials.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initializeDatabase();
