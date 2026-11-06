const express = require('express');
const router = express.Router();

const {
  protect,
  authorize,
} = require('../middleware/auth');

const c = require('../controllers/erpController');

const crud = (
  path,
  handlers,
  roles = ['admin'],
) => {
  router.get(
    path,
    protect,
    authorize(...roles),
    handlers.list,
  );

  router.get(
    `${path}/:id`,
    protect,
    authorize(...roles),
    handlers.get,
  );

  router.post(
    path,
    protect,
    authorize(...roles),
    handlers.create,
  );

  router.put(
    `${path}/:id`,
    protect,
    authorize(...roles),
    handlers.update,
  );

  router.delete(
    `${path}/:id`,
    protect,
    authorize(...roles),
    handlers.remove,
  );
};

const readOnly = (
  path,
  handlers,
  roles,
) => {
  router.get(
    path,
    protect,
    authorize(...roles),
    handlers.list,
  );

  router.get(
    `${path}/:id`,
    protect,
    authorize(...roles),
    handlers.get,
  );
};

// Departments
crud('/departments', c.departments, ['admin']);

// OPD / Visits
router.get(
  '/visits',
  protect,
  authorize('admin', 'doctor', 'patient'),
  c.visits.list,
);

router.get(
  '/visits/:id',
  protect,
  authorize('admin', 'doctor', 'patient'),
  c.visits.get,
);

router.post(
  '/visits',
  protect,
  authorize('admin', 'doctor'),
  c.visits.create,
);

router.put(
  '/visits/:id',
  protect,
  authorize('admin', 'doctor'),
  c.visits.update,
);

router.delete(
  '/visits/:id',
  protect,
  authorize('admin', 'doctor'),
  c.visits.remove,
);

// Prescriptions
router.get(
  '/prescriptions',
  protect,
  authorize(
    'admin',
    'doctor',
    'patient',
    'pharmacist',
  ),
  c.prescriptions.list,
);

router.get(
  '/prescriptions/:id',
  protect,
  authorize(
    'admin',
    'doctor',
    'patient',
    'pharmacist',
  ),
  c.prescriptions.get,
);

router.post(
  '/prescriptions',
  protect,
  authorize('admin', 'doctor'),
  c.prescriptions.create,
);

router.put(
  '/prescriptions/:id',
  protect,
  authorize('admin', 'doctor', 'pharmacist'),
  c.prescriptions.update,
);

router.delete(
  '/prescriptions/:id',
  protect,
  authorize('admin', 'doctor'),
  c.prescriptions.remove,
);

// Medicines
router.get(
  '/medicines/low-stock',
  protect,
  authorize('admin', 'pharmacist'),
  c.medicines.lowStock,
);

crud(
  '/medicines',
  c.medicines,
  ['admin', 'pharmacist'],
);

// Laboratory test definitions
crud(
  '/lab-tests',
  c.labTests,
  ['admin', 'lab-technician'],
);

// Patient laboratory test records.
router.get(
  '/lab-test-records',
  protect,
  authorize('admin', 'lab-technician', 'patient'),
  c.labTestRecords.list,
);

router.get(
  '/lab-test-records/:id',
  protect,
  authorize('admin', 'lab-technician', 'patient'),
  c.labTestRecords.get,
);

router.post(
  '/lab-test-records',
  protect,
  authorize('admin', 'lab-technician'),
  c.labTestRecords.create,
);

router.put(
  '/lab-test-records/:id',
  protect,
  authorize('admin', 'lab-technician'),
  c.labTestRecords.update,
);

router.delete(
  '/lab-test-records/:id',
  protect,
  authorize('admin', 'lab-technician'),
  c.labTestRecords.remove,
);
// Patients
readOnly(
  '/patients',
  c.patients,
  ['admin', 'accountant'],
);
// Billing
crud(
  '/invoices',
  c.invoices,
  ['admin', 'accountant'],
);

readOnly(
  '/invoices',
  c.invoices,
  ['patient'],
);

// Beds
crud(
  '/beds',
  c.beds,
  ['admin', 'nurse'],
);

// Admissions
crud(
  '/admissions',
  c.admissions,
  ['admin', 'doctor', 'nurse'],
);

readOnly(
  '/admissions',
  c.admissions,
  ['patient'],
);

// Audit logs
router.get(
  '/audit-logs',
  protect,
  authorize('admin'),
  c.audit.list,
);

// Notifications
router.get(
  '/notifications',
  protect,
  c.notifications.list,
);

router.put(
  '/notifications/:id/read',
  protect,
  c.notifications.markRead,
);

// Dashboard
router.get(
  '/dashboard',
  protect,
  c.dashboard,
);

module.exports = router;
