const express = require('express');
const router = express.Router();
const { getAllPatients, getMyPatientProfile, getPatientById, updatePatientProfile, addMedicalHistory, getPatientStats } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin', 'doctor', 'receptionist', 'nurse', 'lab-technician'), getAllPatients);
router.get('/profile/me', protect, authorize('patient'), getMyPatientProfile);
router.get('/stats/me', protect, authorize('patient'), getPatientStats);
router.get('/:id', protect, authorize('admin', 'doctor', 'receptionist', 'nurse', 'lab-technician'), getPatientById);
router.put('/profile', protect, authorize('patient'), updatePatientProfile);
router.post('/medical-history', protect, authorize('patient', 'doctor', 'admin'), addMedicalHistory);

module.exports = router;
