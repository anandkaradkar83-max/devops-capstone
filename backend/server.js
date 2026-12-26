const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

// Request logging middleware for observability
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Initialize table with retry logic
async function initDB() {
  for (let i = 0; i < 10; i++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS deployments (
          id SERIAL PRIMARY KEY,
          service_name VARCHAR(100) NOT NULL,
          status VARCHAR(50) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('Database initialized successfully.');
      return;
    } catch (err) {
      console.log('Waiting for database to be ready...', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

// Health check endpoint for Docker
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'healthy', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', error: err.message });
  }
});

// Get all records
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM deployments ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching items:', err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

// Create a record
app.post('/api/items', async (req, res) => {
  const { service_name, status } = req.body;
  if (!service_name || !status) {
    return res.status(400).json({ error: 'service_name and status are required' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO deployments (service_name, status) VALUES ($1, $2) RETURNING *',
      [service_name, status]
    );
    console.log('Created record:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting item:', err);
    res.status(500).json({ error: 'Database insert failed' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend service running on port ${PORT}`);
  initDB();
});
