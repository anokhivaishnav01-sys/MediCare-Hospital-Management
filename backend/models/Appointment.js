const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Doctor ID is required'],
    },
    doctorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    patientProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    time: {
      type: String,
      required: [true, 'Appointment time is required'],
    },
    type: {
      type: String,
      enum: ['consultation', 'follow-up', 'emergency', 'routine-checkup'],
      default: 'consultation',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    symptoms: {
      type: String,
      maxlength: [500, 'Symptoms description cannot exceed 500 characters'],
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    prescription: {
      type: String,
    },
    followUpDate: {
      type: Date,
    },
    fee: {
      type: Number,
      default: 0,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for efficient querying
appointmentSchema.index({ patientId: 1, date: -1 });
appointmentSchema.index({ doctorId: 1, date: -1 });
appointmentSchema.index({ status: 1 });

// FIX: Race-condition-proof double-booking prevention.
// The application-level `findOne` conflict check in the controller has a TOCTOU
// (time-of-check-to-time-of-use) gap: two concurrent requests can both pass the
// check before either document is inserted. A DB-level unique index closes that
// gap by making MongoDB itself reject the second insert.
//
// MongoDB's partialFilterExpression only supports equality (not $in), so we
// create one partial unique index per "slot-holding" status instead of one
// index with $in: ['pending', 'confirmed'].
appointmentSchema.index(
  { doctorId: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' }, name: 'uniq_slot_pending' }
);
appointmentSchema.index(
  { doctorId: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' }, name: 'uniq_slot_confirmed' }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
