const express = require('express');
const cors = require('cors');
const sequelize = require('./src/config/database');
const authRoutes = require('./src/routes/authRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware (Agar bisa baca JSON)
app.use(express.json());
app.use(cors());

// Gunakan Routes
app.use('/auth', authRoutes);

// Sinkronisasi Database & Jalankan Server
// force: false artinya jangan hapus tabel kalau sudah ada
sequelize.sync({ force: false }).then(() => {
    console.log("✅ Database db_auth Connected & Synced!");
    app.listen(PORT, () => {
        console.log(`🚀 Auth Service berjalan di http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("❌ Gagal konek database:", err);
});