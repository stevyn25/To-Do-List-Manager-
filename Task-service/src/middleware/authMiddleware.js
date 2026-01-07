const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // 1. Ambil token dari Header (Format: "Bearer <token>")
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Ambil bagian tokennya saja

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak! Token tidak ada." });
    }

    try {
        // 2. Verifikasi Token dengan kunci rahasia yang sama dengan Auth Service
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 3. Simpan data user (id & role) ke dalam request agar bisa dipakai di Controller
        req.user = decoded; 
        
        next(); // Lanjut ke controller
    } catch (error) {
        return res.status(403).json({ message: "Token tidak valid atau kadaluarsa." });
    }
};

module.exports = verifyToken;