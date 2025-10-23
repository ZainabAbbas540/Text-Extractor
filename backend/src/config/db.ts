import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'textextract_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test the connection on startup
db.getConnection()
  .then(connection => {
    console.log('MySQL Database connected...');
    connection.release();
  })
  .catch(error => {
    console.error('!!! DATABASE CONNECTION FAILED !!!');
    console.error('Error connecting to MySQL:', error.message);
    console.error('Please ensure your XAMPP MySQL server is running and the credentials in the .env file are correct.');
    process.exit(1);
  });

export default db;