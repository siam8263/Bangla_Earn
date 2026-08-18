const express = require('express');
const { Client } = require('pg');
require('dotenv').config();

const app = express();
app.use(express.json());

// ১. Supabase ডাটাবেজ কানেকশন সেটআপ
const db = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false } // ক্লাউড কানেকশনের জন্য এটি জরুরি
});

db.connect((err) => {
    if (err) {
        console.error('Supabase ডাটাবেজ কানেক্ট হতে সমস্যা হয়েছে:', err.message);
        return;
    }
    console.log('Supabase (PostgreSQL) ডাটাবেজ সফলভাবে কানেক্ট হয়েছে!');
});

// ২. ডাটা দেখার API (GET Route)
app.get('/users', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM users');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ৩. ডাটা সেভ করার API (POST Route)
app.post('/users', async (req, res) => {
    const { name, email } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
            [name, email]
        );
        res.status(201).json({ message: 'ডাটা সফলভাবে সেভ হয়েছে!', data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`সার্ভার চলছে পোর্টে: ${PORT}`);
});
