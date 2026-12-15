const express = require('express');
const router = express.Router();
const {
  createMeeting,
  getAllMeetings,
  assignParticipants,
  getMyMeetings,
} = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/my', protect, authorizeRoles('PARTICIPANT'), getMyMeetings);
router.post('/', protect, authorizeRoles('ORGANIZER'), createMeeting);
router.get('/', protect, authorizeRoles('ORGANIZER'), getAllMeetings);
router.post('/:id/participants', protect, authorizeRoles('ORGANIZER'), assignParticipants);

module.exports = router;
