const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  condition: { type: String, required: true },
  diagnosedDate: { type: Date },
  notes: { type: String },
});

const patientSchema = new mongoose.Schema(
  {
    // Human-friendly hospital patient number (shown to staff/admin).
    patientNumber: {
      type: Number,
      unique: true,
      sparse: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      min: [0, 'Age cannot be negative'],
      max: [150, 'Age cannot exceed 150'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
      default: '',
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipCode: { type: String, trim: true },
    },
    emergencyContact: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      relationship: { type: String, trim: true },
    },
    medicalHistory: [medicalHistorySchema],
    allergies: [{ type: String }],
    currentMedications: [{ type: String }],
    insuranceInfo: {
      provider: { type: String },
      policyNumber: { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
