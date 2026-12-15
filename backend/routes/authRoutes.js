const express = require('express');
const router = express.Router();
const { register, login, getMe, getParticipants } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/participants', protect, authorizeRoles('ORGANIZER'), getParticipants);

module.exports = router;
