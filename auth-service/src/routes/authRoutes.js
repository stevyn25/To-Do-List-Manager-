const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Pastikan path ini benar mengarah ke file yang baru dibuat di Langkah 1
const { authenticateToken } = require('../Middleware/authMiddleware'); 

router.post('/register', authController.register);
router.post('/login', authController.login);

// Endpoint baru (Wajib pakai middleware ini agar aman)
router.get('/users', authenticateToken, authController.getAllUsers);

module.exports = router;