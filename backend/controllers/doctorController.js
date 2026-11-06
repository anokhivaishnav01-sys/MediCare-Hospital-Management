const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
const getAllDoctors = async (req, res, next) => {
  try {
    const { specialization, page = 1, limit = 10, search } = req.query;

    let userQuery = { role: 'doctor', isActive: true };
    if (search) userQuery.$or = [{ name: { $regex: search, $options: 'i' } }];

    const users = await User.find(userQuery).select('_id name email phone avatar');
    const userIds = users.map((u) => u._id);

    let doctorQuery = { userId: { $in: userIds } };
    if (specialization) doctorQuery.specialization = { $regex: specialization, $options: 'i' };

    const total = await Doctor.countDocuments(doctorQuery);
    const doctors = await Doctor.find(doctorQuery)
      .populate('userId', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), doctors });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone avatar');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor profile (for logged-in doctor)
// @route   GET /api/doctors/profile/me
// @access  Private (Doctor)
const getMyDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'name email phone avatar');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private (Doctor)
const updateDoctorProfile = async (req, res, next) => {
  try {
    const { specialization, qualification, experience, consultationFee, bio, availability, department, isAvailable } = req.body;

    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { specialization, qualification, experience, consultationFee, bio, availability, department, isAvailable },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone avatar');

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    res.json({ success: true, message: 'Doctor profile updated', doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile by admin
// @route   PUT /api/doctors/:id
// @access  Admin
const updateDoctorByAdmin = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate(
      'userId',
      'name email phone avatar'
    );
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor updated', doctor });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor stats
// @route   GET /api/doctors/stats/me
// @access  Private (Doctor)
const getDoctorStats = async (req, res, next) => {
  try {
    const Appointment = require('../models/Appointment');
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    const [total, pending, confirmed, completed, cancelled] = await Promise.all([
      Appointment.countDocuments({ doctorId: req.user._id }),
      Appointment.countDocuments({ doctorId: req.user._id, status: 'pending' }),
      Appointment.countDocuments({ doctorId: req.user._id, status: 'confirmed' }),
      Appointment.countDocuments({ doctorId: req.user._id, status: 'completed' }),
      Appointment.countDocuments({ doctorId: req.user._id, status: 'cancelled' }),
    ]);

    res.json({ success: true, stats: { total, pending, confirmed, completed, cancelled, totalPatients: doctor.totalPatients } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllDoctors, getDoctorById, getMyDoctorProfile, updateDoctorProfile, updateDoctorByAdmin, getDoctorStats };
