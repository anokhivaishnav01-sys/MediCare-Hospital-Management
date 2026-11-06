const express = require('express');
const router = express.Router();
const {
  bookAppointment, getAllAppointments, getMyAppointments, getDoctorAppointments,
  getAppointmentById, updateAppointmentStatus, cancelAppointment, getAppointmentStats,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');
const { validateAppointment } = require('../middleware/validate');

router.post('/', protect, authorize('patient'), validateAppointment, bookAppointment);
router.get('/', protect, authorize('admin', 'receptionist'), getAllAppointments);
router.get('/stats', protect, authorize('admin', 'receptionist'), getAppointmentStats);
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/cancel', protect, cancelAppointment);

module.exports = router;
