const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

// เชื่อมต่อฐานข้อมูล PostgreSQL ในเครื่องเดียวกัน (127.0.0.1)
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionTimeoutMillis: 3000,
});

// 1. เปิดให้โหลดหน้าเว็บ UI จากโฟลเดอร์ public
app.use(express.static(path.join(__dirname, 'public')));

// 2. API เช็กสถานะ Node.js Server (กล่องที่ 1)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Node.js Server is running smoothly!' 
  });
});

// 3. API เช็กการเชื่อมต่อฐานข้อมูล (กล่องที่ 2)
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'Success',
      message: 'เชื่อมต่อ PostgreSQL ผ่านตัวแปร .env สำเร็จ!',
      server_time: result.rows.now
    });
  } catch (err) {
    console.error('Database Error:', err.message);
    res.status(500).json({ 
      status: 'Error', 
      message: 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ',
      error: err.message 
    });
  }
});

const os = require('os');

// 4. สั่งให้ Server ฟังที่ 0.0.0.0 และแสดงลิงก์ภาษาอังกฤษใน Terminal
app.listen(port, '0.0.0.0', () => {
  console.log(`\n▵⚆⚉ Server is running and listening on all interfaces!`);
  console.log(`▸ Local:     http://localhost:${port}`);

  // ดึงเลข IP ของ Wi-Fi / LAN และ Tailscale มาแสดงเป็นลิงก์
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`▸ Network:   http://${net.address}:${port} (${name})`);
      }
    }
  }
  console.log('');
});