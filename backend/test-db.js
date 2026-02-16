const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('✓ Database connected successfully!');

    // Test query
    const [rows] = await connection.execute('SELECT DATABASE() as db');
    console.log('✓ Current database:', rows[0].db);

    // Check tables
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('✓ Tables found:', tables.length);
    tables.forEach(table => {
      console.log('  -', Object.values(table)[0]);
    });

    await connection.end();
    console.log('✓ Connection closed');
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
  }
}

testConnection();