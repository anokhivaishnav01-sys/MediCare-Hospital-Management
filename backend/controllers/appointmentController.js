const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private (Patient)
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, time, type, symptoms } = req.body;

    // FIX: Validate the doctor exists and is active before booking
    const doctorUser = await User.findOne({ _id: doctorId, role: 'doctor', isActive: true });
    if (!doctorUser) {
      return res.status(404).json({ success: false, message: 'Doctor not found or is not available' });
    }

    // Check for conflicts
    const conflict = await Appointment.findOne({
      doctorId,
      date: new Date(date),
      time,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (conflict) {
      return res.status(400).json({ success: false, message: 'This time slot is already booked' });
    }

    // Get doctor profile for fee
    const doctorProfile = await Doctor.findOne({ userId: doctorId });
    const patientProfile = await Patient.findOne({ userId: req.user._id });

    let appointment;
    try {
      appointment = await Appointment.create({
        patientId: req.user._id,
        doctorId,
        doctorProfileId: doctorProfile?._id,
        patientProfileId: patientProfile?._id,
        date: new Date(date),
        time,
        type: type || 'consultation',
        symptoms,
        fee: doctorProfile?.consultationFee || 0,
      });
    } catch (err) {
      // FIX: The pre-check above has a race-condition gap between two concurrent
      // requests. The unique partial index on the Appointment model (doctorId +
      // date + time, scoped to pending/confirmed) is the real source of truth —
      // if it rejects the insert, someone booked this exact slot a moment ago.
      if (err.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'This time slot was just booked by someone else. Please choose another slot.',
        });
      }
      throw err;
    }

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name email phone');

    res.status(201).json({ success: true, message: 'Appointment booked successfully', appointment: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments (Admin)
// @route   GET /api/appointments
// @access  Admin
const getAllAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, date } = req.query;
    const query = {};
    if (status) query.status = status;
    if (date) { const d = new Date(date); query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) }; }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name email phone')
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient's appointments
// @route   GET /api/appointments/my
// @access  Private (Patient)
const getMyAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { patientId: req.user._id };
    if (status) query.status = status;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('doctorId', 'name email phone avatar')
      .populate('doctorProfileId', 'specialization consultationFee')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's appointments
// @route   GET /api/appointments/doctor
// @access  Private (Doctor)
const getDoctorAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, date } = req.query;
    const query = { doctorId: req.user._id };
    if (status) query.status = status;
    if (date) { const d = new Date(date); query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) }; }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone avatar')
      .populate('patientProfileId', 'age gender bloodGroup')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, appointments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone avatar')
      .populate('doctorId', 'name email phone avatar')
      .populate('doctorProfileId', 'specialization consultationFee')
      .populate('patientProfileId', 'age gender bloodGroup');

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Access control
    const isOwner = appointment.patientId._id.toString() === req.user._id.toString();
    const isDoctor = appointment.doctorId._id.toString() === req.user._id.toString();
    if (!isOwner && !isDoctor && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor, Admin)
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes, prescription } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Doctor can only update their own appointments
    if (req.user.role === 'doctor' && appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    appointment.status = status;
    if (notes) appointment.notes = notes;
    if (prescription) appointment.prescription = prescription;

    // If completed, increment patient count
    if (status === 'completed') {
      await Doctor.findOneAndUpdate({ userId: appointment.doctorId }, { $inc: { totalPatients: 1 } });
    }

    await appointment.save();
    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name email phone');

    res.json({ success: true, message: 'Appointment updated', appointment: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const isOwner = appointment.patientId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this appointment' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ success: true, message: 'Appointment cancelled', appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment stats for admin
// @route   GET /api/appointments/stats
// @access  Admin
const getAppointmentStats = async (req, res, next) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

    const [total, pending, confirmed, completed, cancelled, todayCount] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
    ]);

    res.json({ success: true, stats: { total, pending, confirmed, completed, cancelled, todayCount } });
  } catch (error) {
    next(error);
  }
};

module.exports = { bookAppointment, getAllAppointments, getMyAppointments, getDoctorAppointments, getAppointmentById, updateAppointmentStatus, cancelAppointment, getAppointmentStats };
