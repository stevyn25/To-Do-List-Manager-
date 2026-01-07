const jwt = require('jsonwebtoken');

exports.authenticateToken = (req, res, next) => {
    // 1. Ambil header Authorization (Biasanya: "Bearer <token>")
    const authHeader = req.headers['authorization'];
    
    // 2. Pisahkan "Bearer" dan tokennya
    const token = authHeader && authHeader.split(' ')[1];

    // 3. Jika token tidak ada, tolak akses (401 Unauthorized)
    if (!token) {
        return res.status(401).json({ message: "Akses ditolak: Token tidak ditemukan" });
    }

    // 4. Verifikasi Token
    const secretKey = process.env.JWT_SECRET || 'rahasia_super_negara_api';

    jwt.verify(token, secretKey, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Token tidak valid atau kedaluwarsa" });
        }
        
        // 5. Jika sukses, simpan data user ke request agar bisa dipakai di controller
        req.user = user;
        next(); // Lanjut ke fungsi berikutnya (Controller)
    });
};