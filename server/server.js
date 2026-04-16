const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',       
  host: 'localhost',
  database: 'examtest',     
  password: 'HELP5509', 
  port: 5432,
});

app.post('/api/addnews', async (req, res) => {
  const { description } = req.body;
  
  try {
    
    const newUser = await pool.query(
      'INSERT INTO news_table (description) VALUES ($1)',
      [description]
    );
    
    res.status(201).json({
      message: 'News add successfully',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/getnews', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT description FROM news_table'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});