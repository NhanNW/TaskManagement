const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, isManager } = require('../middleware/authMiddleware');

// api/users/
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

router.get('/members', verifyToken, isManager, userController.getAllMembers);
router.get('/me', verifyToken, userController.getProfile);
router.put('/update', verifyToken, userController.updateProfile);
router.put('/change-password', verifyToken, userController.changePassword);
module.exports = router;