const Patient = require('../models/Patient');
const User = require('../models/User');

const getNextPatientNumber = async () => {
  const lastPatient = await Patient.findOne({
    patientNumber: { $exists: true, $ne: null },
  })
    .sort({ patientNumber: -1 })
    .select('patientNumber')
    .lean();

  return (lastPatient?.patientNumber || 0) + 1;
};

const ensurePatientNumber = async (patient) => {
  if (patient.patientNumber) return patient;

  patient.patientNumber = await getNextPatientNumber();
  await patient.save();
  return patient;
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Admin, Doctor, Receptionist, Nurse, Lab Technician
const getAllPatients = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    const userQuery = { role: 'patient', isActive: true };

    if (search) {
      userQuery.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(userQuery).select('_id');
    const userIds = users.map((u) => u._id);

    const total = await Patient.countDocuments({
      userId: { $in: userIds },
    });

    let patients = await Patient.find({
      userId: { $in: userIds },
    })
      .populate('userId', 'name email phone avatar')
      .sort({ patientNumber: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Older patients created before the patient-number feature may not have
    // a number yet. Give them one automatically so the UI stays consistent.
    for (const patient of patients) {
      if (!patient.patientNumber) {
        await ensurePatientNumber(patient);
      }
    }

    // Re-fetch populated data after any backfill.
    patients = await Patient.find({
      userId: { $in: userIds },
    })
      .populate('userId', 'name email phone avatar')
      .sort({ patientNumber: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      patients,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient profile (self)
// @route   GET /api/patients/profile/me
// @access  Private (Patient)
const getMyPatientProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id })
      .populate('userId', 'name email phone avatar');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found',
      });
    }

    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Admin, Doctor, Receptionist, Nurse, Lab Technician
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'name email phone avatar');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found',
      });
    }

    if (!patient.patientNumber) {
      await ensurePatientNumber(patient);
    }

    res.json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private (Patient)
const updatePatientProfile = async (req, res, next) => {
  try {
    const {
      age,
      gender,
      bloodGroup,
      address,
      emergencyContact,
      allergies,
      currentMedications,
      insuranceInfo,
    } = req.body;

    const patient = await Patient.findOneAndUpdate(
      { userId: req.user._id },
      {
        age,
        gender,
        bloodGroup,
        address,
        emergencyContact,
        allergies,
        currentMedications,
        insuranceInfo,
      },
      { new: true, runValidators: true },
    ).populate('userId', 'name email phone avatar');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found',
      });
    }

    res.json({
      success: true,
      message: 'Patient profile updated',
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add medical history entry
// @route   POST /api/patients/medical-history
// @access  Private (Patient, Doctor, Admin)
const addMedicalHistory = async (req, res, next) => {
  try {
    const { condition, diagnosedDate, notes, patientId } = req.body;
    const userId = patientId || req.user._id;

    const patient = await Patient.findOne({ userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found',
      });
    }

    patient.medicalHistory.push({
      condition,
      diagnosedDate,
      notes,
    });

    await patient.save();

    res.json({
      success: true,
      message: 'Medical history added',
      patient,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient stats
// @route   GET /api/patients/stats/me
// @access  Private (Patient)
const getPatientStats = async (req, res, next) => {
  try {
    const Appointment = require('../models/Appointment');

    const [total, upcoming, completed, cancelled] =
      await Promise.all([
        Appointment.countDocuments({
          patientId: req.user._id,
        }),
        Appointment.countDocuments({
          patientId: req.user._id,
          status: { $in: ['pending', 'confirmed'] },
          date: { $gte: new Date() },
        }),
        Appointment.countDocuments({
          patientId: req.user._id,
          status: 'completed',
        }),
        Appointment.countDocuments({
          patientId: req.user._id,
          status: 'cancelled',
        }),
      ]);

    res.json({
      success: true,
      stats: { total, upcoming, completed, cancelled },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPatients,
  getMyPatientProfile,
  getPatientById,
  updatePatientProfile,
  addMedicalHistory,
  getPatientStats,
  getNextPatientNumber,
};
