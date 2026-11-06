const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');

dotenv.config();

async function run() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/hospital_management';
    console.log('Connecting to:', mongoUri);
    await mongoose.connect(mongoUri);
    console.log('Connected!');

    const users = await User.find({});
    console.log(`Found ${users.length} users:`);
    for (const u of users) {
      console.log(`- Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, Active: ${u.isActive}`);
    }

    const doctors = await Doctor.find({});
    console.log(`Found ${doctors.length} doctors.`);

    const patients = await Patient.find({});
    console.log(`Found ${patients.length} patients.`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

run();
