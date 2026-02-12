const { Client } = require('pg');
require('dotenv').config();

// Connect to 'postgres' database to create the new database
const connectionString = process.env.DATABASE_URL.replace('/hostelhub', '/postgres');

async function createDatabase() {
    const client = new Client({ connectionString });
    try {
        await client.connect();
        console.log("Connected to PostgreSQL (postgres database).");
        await client.query('CREATE DATABASE hostelhub');
        console.log("✅ Database 'hostelhub' created successfully!");
    } catch (error) {
        if (error.code === '42P04') {
            console.log("ℹ️ Database 'hostelhub' already exists.");
        } else {
            console.error("❌ Failed to create database!");
            console.error("Error message:", error.message);
        }
    } finally {
        await client.end();
    }
}

createDatabase();
