const express = require('express');
const cors = require('cors');
const sequelize = require('./src/config/database');
const taskRoutes = require('./src/routes/taskRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002; // Port 3002

app.use(express.json());
app.use(cors());

// Routing
app.use('/tasks', taskRoutes);

// Sync Database
sequelize.sync({ force: false }).then(() => {
    console.log("✅ Database db_project Connected & Synced!");
    app.listen(PORT, () => {
        console.log(`🚀 Task Service berjalan di http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("❌ Gagal konek database:", err);
});