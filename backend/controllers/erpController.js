const Department = require('../models/Department');
const Visit = require('../models/Visit');
const Prescription = require('../models/Prescription');
const Medicine = require('../models/Medicine');
const LabTest = require('../models/LabTest');
const LabTestRecord = require('../models/LabTestRecord');
const Invoice = require('../models/Invoice');
const Bed = require('../models/Bed');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Patient = require('../models/Patient');

const list =
  (Model) =>
  async (req, res, next) => {
    try {
      const docs = await Model.find({})
        .sort({ createdAt: -1 })
        .limit(
          Math.min(
            Number(req.query.limit) || 100,
            500,
          ),
        );

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  };

const get =
  (Model) =>
  async (req, res, next) => {
    try {
      const doc = await Model.findById(req.params.id);

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Record not found',
        });
      }

      res.json({ success: true, data: doc });
    } catch (e) {
      next(e);
    }
  };

const create =
  (Model) =>
  async (req, res, next) => {
    try {
      const doc = await Model.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Record created successfully',
        data: doc,
      });
    } catch (e) {
      next(e);
    }
  };

const update =
  (Model) =>
  async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        },
      );

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Record not found',
        });
      }

      res.json({
        success: true,
        message: 'Record updated successfully',
        data: doc,
      });
    } catch (e) {
      next(e);
    }
  };

const remove =
  (Model) =>
  async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndDelete(
        req.params.id,
      );

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Record not found',
        });
      }

      res.json({
        success: true,
        message: 'Record deleted successfully',
      });
    } catch (e) {
      next(e);
    }
  };

exports.departments = {
  list: list(Department),
  get: get(Department),
  create: create(Department),
  update: update(Department),
  remove: remove(Department),
};

exports.visits = {
  list: async (req, res, next) => {
    try {
      let q = {};

      if (req.user.role === 'patient') {
        q.patientId = req.user._id;
      }

      if (req.user.role === 'doctor') {
        q.doctorId = req.user._id;
      }

      const docs = await Visit.find(q)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name email')
        .sort({ visitDate: -1 });

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },
  get: get(Visit),
  create: create(Visit),
  update: update(Visit),
  remove: remove(Visit),
};

exports.prescriptions = {
  list: async (req, res, next) => {
    try {
      let q = {};

      if (req.user.role === 'patient') {
        q.patientId = req.user._id;
      }

      if (req.user.role === 'doctor') {
        q.doctorId = req.user._id;
      }

      const docs = await Prescription.find(q)
        .populate('patientId', 'name')
        .populate('doctorId', 'name')
        .sort({ createdAt: -1 });

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },
  get: get(Prescription),
  create: create(Prescription),
  update: update(Prescription),
  remove: remove(Prescription),
};

exports.medicines = {
  list: list(Medicine),
  get: get(Medicine),
  create: create(Medicine),
  update: update(Medicine),
  remove: remove(Medicine),

  lowStock: async (req, res, next) => {
    try {
      const docs = await Medicine.find({
        $expr: {
          $lte: ['$quantity', '$reorderLevel'],
        },
        isActive: true,
      });

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },
};

exports.labTests = {
  list: list(LabTest),
  get: get(LabTest),
  create: create(LabTest),
  update: update(LabTest),
  remove: remove(LabTest),
};

exports.labTestRecords = {
  list: async (req, res, next) => {
    try {
      let query = {};

      if (req.user.role === 'patient') {
        const patient = await Patient.findOne({
          userId: req.user._id,
        }).select('_id');

        if (!patient) {
          return res.json({ success: true, data: [] });
        }

        query.patientId = patient._id;
      }

      const docs = await LabTestRecord.find(query)
        .populate({
          path: 'patientId',
          populate: {
            path: 'userId',
            select: 'name email phone',
          },
        })
        .populate('testId', 'name category price normalRange')
        .populate('testedBy', 'name email')
        .sort({ testedAt: -1, createdAt: -1 });

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },

  get: async (req, res, next) => {
    try {
      const doc = await LabTestRecord.findById(
        req.params.id,
      )
        .populate({
          path: 'patientId',
          populate: {
            path: 'userId',
            select: 'name email phone',
          },
        })
        .populate('testId', 'name category price normalRange')
        .populate('testedBy', 'name email');

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Lab test record not found',
        });
      }

      if (
        req.user.role === 'patient' &&
        String(doc.patientId?.userId?._id) !==
          String(req.user._id)
      ) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to view this lab record',
        });
      }

      res.json({ success: true, data: doc });
    } catch (e) {
      next(e);
    }
  },

  create: async (req, res, next) => {
    try {
      const { patientId, testId, result, remarks, status } =
        req.body;

      const patient = await Patient.findById(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      const test = await LabTest.findById(testId);

      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Laboratory test not found',
        });
      }

      const doc = await LabTestRecord.create({
        patientId,
        testId,
        result,
        remarks,
        status: status || 'completed',
        testedBy: req.user._id,
        testedAt: new Date(),
      });

      const populated = await LabTestRecord.findById(
        doc._id,
      )
        .populate({
          path: 'patientId',
          populate: {
            path: 'userId',
            select: 'name email phone',
          },
        })
        .populate('testId', 'name category price normalRange')
        .populate('testedBy', 'name email');

      res.status(201).json({
        success: true,
        message: 'Lab test record saved successfully',
        data: populated,
      });
    } catch (e) {
      next(e);
    }
  },

  update: async (req, res, next) => {
    try {
      const doc = await LabTestRecord.findByIdAndUpdate(
        req.params.id,
        {
          result: req.body.result,
          remarks: req.body.remarks,
          status: req.body.status,
          testedAt:
            req.body.testedAt || new Date(),
        },
        {
          new: true,
          runValidators: true,
        },
      )
        .populate({
          path: 'patientId',
          populate: {
            path: 'userId',
            select: 'name email phone',
          },
        })
        .populate('testId', 'name category price normalRange')
        .populate('testedBy', 'name email');

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Lab test record not found',
        });
      }

      res.json({
        success: true,
        message: 'Lab test record updated successfully',
        data: doc,
      });
    } catch (e) {
      next(e);
    }
  },

  remove: remove(LabTestRecord),
};

exports.invoices = {
  list: async (req, res, next) => {
    try {
      let q = {};

      if (req.user.role === 'patient') {
        q.patientId = req.user._id;
      }

      const docs = await Invoice.find(q)
        .populate('patientId', 'name email phone')
        .sort({ createdAt: -1 });

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },
  get: get(Invoice),
  create: create(Invoice),
  update: update(Invoice),
  remove: remove(Invoice),
};

exports.beds = {
  list: list(Bed),
  get: get(Bed),
  create: create(Bed),
  update: update(Bed),
  remove: remove(Bed),
};

exports.admissions = {
  list: async (req, res, next) => {
    try {
      let q = {};

      if (req.user.role === 'patient') {
        q.patientId = req.user._id;
      }

      if (req.user.role === 'doctor') {
        q.doctorId = req.user._id;
      }

      const docs = await Admission.find(q)
        .populate('patientId', 'name')
        .populate('doctorId', 'name')
        .populate('bedId');

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },

  get: get(Admission),

  create: async (req, res, next) => {
    try {
      const doc = await Admission.create(req.body);

      if (doc.bedId) {
        await Bed.findByIdAndUpdate(doc.bedId, {
          status: 'occupied',
        });
      }

      res.status(201).json({
        success: true,
        message: 'Patient admitted successfully',
        data: doc,
      });
    } catch (e) {
      next(e);
    }
  },

  update: async (req, res, next) => {
    try {
      const doc = await Admission.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        },
      );

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: 'Admission not found',
        });
      }

      if (
        req.body.status === 'discharged' &&
        doc.bedId
      ) {
        await Bed.findByIdAndUpdate(doc.bedId, {
          status: 'available',
        });
      }

      res.json({
        success: true,
        message: 'Admission updated successfully',
        data: doc,
      });
    } catch (e) {
      next(e);
    }
  },

  remove: remove(Admission),
};

exports.audit = {
  list: async (req, res, next) => {
    try {
      const docs = await AuditLog.find({})
        .populate('userId', 'name email role')
        .sort({ createdAt: -1 })
        .limit(200);

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },
};

exports.notifications = {
  list: async (req, res, next) => {
    try {
      const docs = await Notification.find({
        userId: req.user._id,
      })
        .sort({ createdAt: -1 })
        .limit(100);

      res.json({ success: true, data: docs });
    } catch (e) {
      next(e);
    }
  },

  markRead: async (req, res, next) => {
    try {
      const doc =
        await Notification.findOneAndUpdate(
          {
            _id: req.params.id,
            userId: req.user._id,
          },
          { read: true },
          { new: true },
        );

      res.json({ success: true, data: doc });
    } catch (e) {
      next(e);
    }
  },
};
// Patients
exports.patients = {
  list: async (req, res, next) => {
    try {
      const patients = await Patient.find({})
        .select('_id name email phone')
        .sort({ name: 1 });

      res.json({
        success: true,
        data: patients,
      });
    } catch (e) {
      next(e);
    }
  },

  get: async (req, res, next) => {
    try {
      const patient = await Patient.findById(req.params.id)
        .select('_id name email phone');

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      res.json({
        success: true,
        data: patient,
      });
    } catch (e) {
      next(e);
    }
  },
};
exports.dashboard = async (req, res, next) => {
  try {
    const [
      users,
      doctors,
      patients,
      appointments,
      visits,
      invoices,
      medicines,
      admissions,
      labTestRecords,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'patient' }),
      require('../models/Appointment').countDocuments(),
      Visit.countDocuments(),
      Invoice.countDocuments(),
      Medicine.countDocuments(),
      Admission.countDocuments({
        status: 'admitted',
      }),
      LabTestRecord.countDocuments(),
    ]);

    const revenue = await Invoice.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$total' },
          paid: { $sum: '$paidAmount' },
        },
      },
    ]);

    res.json({
      success: true,
      stats: {
        users,
        doctors,
        patients,
        appointments,
        visits,
        invoices,
        medicines,
        admissions,
        labTestRecords,
        potentialRevenue:
          revenue[0]?.total || 0,
        collectedRevenue:
          revenue[0]?.paid || 0,
      },
    });
  } catch (e) {
    next(e);
  }
};
