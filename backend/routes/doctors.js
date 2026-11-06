const express = require('express');
const router = express.Router();
const { getAllDoctors, getDoctorById, getMyDoctorProfile, updateDoctorProfile, updateDoctorByAdmin, getDoctorStats } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getAllDoctors);
router.get('/profile/me', protect, authorize('doctor'), getMyDoctorProfile);
router.get('/stats/me', protect, authorize('doctor'), getDoctorStats);
router.get('/:id', getDoctorById);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);
router.put('/:id', protect, authorize('admin'), updateDoctorByAdmin);

module.exports = router;
