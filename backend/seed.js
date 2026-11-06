const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Department = require('./models/Department');
const Medicine = require('./models/Medicine');
const LabTest = require('./models/LabTest');
const Bed = require('./models/Bed');

const users = [
  {
    name: 'Admin User',
    email: 'admin@medicare.com',
    password: 'admin123',
    role: 'admin',
    phone: '+91 9000000001',
  },
  {
    name: 'Dr. Jane Smith',
    email: 'doctor@medicare.com',
    password: 'doctor123',
    role: 'doctor',
    phone: '+91 9000000002',
    department: 'General Medicine',
  },
  {
    name: 'John Patient',
    email: 'patient@medicare.com',
    password: 'patient123',
    role: 'patient',
    phone: '+91 9000000003',
  },
  {
    name: 'Reception Desk',
    email: 'reception@medicare.com',
    password: 'staff123',
    role: 'receptionist',
    phone: '+91 9000000004',
    employeeId: 'EMP-001',
  },
  {
    name: 'Nurse Emily',
    email: 'nurse@medicare.com',
    password: 'staff123',
    role: 'nurse',
    phone: '+91 9000000005',
    employeeId: 'EMP-002',
  },
  {
    name: 'Pharmacy Desk',
    email: 'pharmacy@medicare.com',
    password: 'staff123',
    role: 'pharmacist',
    phone: '+91 9000000006',
    employeeId: 'EMP-003',
  },
  {
    name: 'Lab Technician',
    email: 'lab@medicare.com',
    password: 'staff123',
    role: 'lab-technician',
    phone: '+91 9000000007',
    employeeId: 'EMP-004',
  },
  {
    name: 'Accounts Desk',
    email: 'accounts@medicare.com',
    password: 'staff123',
    role: 'accountant',
    phone: '+91 9000000008',
    employeeId: 'EMP-005',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const demo of users) {
      let user = await User.findOne({
        email: demo.email,
      });

      if (!user) {
        user = new User(demo);
      } else {
        // Keep demo credentials usable after previous test runs.
        user.name = demo.name;
        user.email = demo.email;
        user.password = demo.password;
        user.role = demo.role;
        user.phone = demo.phone;
        user.department = demo.department;
        user.employeeId = demo.employeeId;
        user.isActive = true;
      }

      await user.save();

      if (demo.role === 'doctor') {
        const doctor =
          await Doctor.findOne({
            userId: user._id,
          });

        if (!doctor) {
          await Doctor.create({
            userId: user._id,
            specialization: 'General Medicine',
            qualification: 'MBBS, MD',
            experience: 8,
            consultationFee: 500,
            department:
              demo.department,
            isAvailable: true,
          });
        }
      }

      if (demo.role === 'patient') {
        const patient =
          await Patient.findOne({
            userId: user._id,
          });

        if (!patient) {
          await Patient.create({
            userId: user._id,
            age: 32,
            gender: 'Male',
            bloodGroup: 'O+',
            allergies: ['Penicillin'],
          });
        }
      }
    }

    const departments = [
      ['General Medicine', 'GEN'],
      ['Cardiology', 'CARD'],
      ['Orthopedics', 'ORTH'],
      ['Pediatrics', 'PED'],
      ['Laboratory', 'LAB'],
    ];

    for (const [name, code] of departments) {
      await Department.updateOne(
        { code },
        {
          $setOnInsert: {
            name,
            code,
            description: `${name} Department`,
          },
        },
        { upsert: true },
      );
    }

    const medicines = [
      ['Paracetamol 500mg', 'Analgesic', 120],
      ['Amoxicillin 500mg', 'Antibiotic', 45],
      ['Omeprazole 20mg', 'Gastro', 80],
      ['Cetirizine 10mg', 'Antiallergic', 30],
    ];

    for (const [
      name,
      category,
      quantity,
    ] of medicines) {
      await Medicine.updateOne(
        { name },
        {
          $setOnInsert: {
            name,
            category,
            quantity,
            reorderLevel: 20,
            purchasePrice: 5,
            sellingPrice: 10,
            manufacturer: 'MediCare Pharma',
            batchNumber: 'B2026',
          },
        },
        { upsert: true },
      );
    }

    const tests = [
      [
        'Complete Blood Count',
        'Hematology',
        350,
        'Hb 12-17 g/dL',
      ],
      [
        'Blood Sugar',
        'Biochemistry',
        150,
        '70-110 mg/dL',
      ],
      [
        'Lipid Profile',
        'Biochemistry',
        600,
        'Total cholesterol <200 mg/dL',
      ],
      [
        'X-Ray Chest',
        'Radiology',
        500,
        'Normal',
      ],
    ];

    for (const [
      name,
      category,
      price,
      normalRange,
    ] of tests) {
      await LabTest.updateOne(
        { name },
        {
          $setOnInsert: {
            name,
            category,
            price,
            normalRange,
          },
        },
        { upsert: true },
      );
    }

    for (let i = 1; i <= 8; i += 1) {
      const roomNumber = String(
        100 + Math.ceil(i / 2),
      );

      await Bed.updateOne(
        {
          roomNumber,
          bedNumber: `B${i}`,
        },
        {
          $setOnInsert: {
            ward:
              i <= 4
                ? 'General Ward'
                : 'Private Ward',
            roomNumber,
            bedNumber: `B${i}`,
            type:
              i <= 4 ? 'general' : 'private',
            dailyCharge:
              i <= 4 ? 800 : 1800,
            status: 'available',
          },
        },
        { upsert: true },
      );
    }

    console.log('\nDemo accounts:');
    console.log(
      'admin@medicare.com / admin123',
    );
    console.log(
      'doctor@medicare.com / doctor123',
    );
    console.log(
      'patient@medicare.com / patient123',
    );
    console.log(
      'reception@medicare.com / staff123',
    );
    console.log(
      'nurse@medicare.com / staff123',
    );
    console.log(
      'pharmacy@medicare.com / staff123',
    );
    console.log(
      'lab@medicare.com / staff123',
    );
    console.log(
      'accounts@medicare.com / staff123',
    );
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
