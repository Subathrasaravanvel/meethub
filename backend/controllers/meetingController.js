const Meeting = require('../models/Meeting');
const User = require('../models/User');

exports.createMeeting = async (req, res) => {
  try {
    const { title, description, startTime, endTime } = req.body;

    if (!title || !startTime || !endTime) {
      return res.status(400).json({ message: 'Title, startTime, and endTime are required' });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }
    if (end <= start) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    const meeting = await Meeting.create({
      title,
      description,
      startTime: start,
      endTime: end,
      organizer: req.user._id,
      participants: [],
    });

    res.status(201).json(meeting);
  } catch (error) {
    res.status(500).json({ message: 'Error creating meeting', error: error.message });
  }
};

exports.getAllMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate('organizer', 'name email')
      .populate('participants', 'name email')
      .sort({ startTime: 1 });
    res.status(200).json(meetings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching meetings' });
  }
};

exports.assignParticipants = async (req, res) => {
  try {
    const { participantIds } = req.body;
    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ message: 'Provide a non-empty array of participantIds' });
    }

    const uniqueIds = [...new Set(participantIds)];

    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const validUsers = await User.find({
      _id: { $in: uniqueIds },
      role: 'PARTICIPANT',
    });

    if (validUsers.length !== uniqueIds.length) {
      return res.status(400).json({
        message: 'One or more IDs are invalid or do not belong to a PARTICIPANT',
      });
    }

    const conflicts = [];
    for (const user of validUsers) {
      const conflictingMeeting = await Meeting.findOne({
        _id: { $ne: meeting._id },
        participants: user._id,
        startTime: { $lt: meeting.endTime },
        endTime: { $gt: meeting.startTime },
      });

      if (conflictingMeeting) {
        conflicts.push({
          participantId: user._id,
          participantName: user.name,
          conflictingMeetingId: conflictingMeeting._id,
          conflictingMeetingTitle: conflictingMeeting.title,
          startTime: conflictingMeeting.startTime,
          endTime: conflictingMeeting.endTime,
        });
      }
    }

    if (conflicts.length > 0) {
      return res.status(409).json({
        message: 'Participant scheduling conflict detected.',
        conflicts,
      });
    }

    const existingSet = new Set(meeting.participants.map((id) => id.toString()));
    uniqueIds.forEach((id) => existingSet.add(id));
    meeting.participants = Array.from(existingSet);

    await meeting.save();
    const updatedMeeting = await Meeting.findById(meeting._id)
      .populate('organizer', 'name email')
      .populate('participants', 'name email');

    res.status(200).json(updatedMeeting);
  } catch (error) {
    res.status(500).json({ message: 'Error assigning participants', error: error.message });
  }
};

exports.getMyMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({ participants: req.user._id })
      .populate('organizer', 'name email')
      .sort({ startTime: 1 });
    res.status(200).json(meetings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assigned meetings' });
  }
};
