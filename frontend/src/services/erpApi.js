// import api from './api';

// const resource = (path) => ({
//   list: (params) =>
//     api.get(`/erp/${path}`, { params }),
//   get: (id) =>
//     api.get(`/erp/${path}/${id}`),
//   create: (data) =>
//     api.post(`/erp/${path}`, data),
//   update: (id, data) =>
//     api.put(`/erp/${path}/${id}`, data),
//   remove: (id) =>
//     api.delete(`/erp/${path}/${id}`),
// });

// export const erpAPI = {
//   dashboard: () => api.get('/erp/dashboard'),

//   departments: resource('departments'),
//   visits: resource('visits'),
//   prescriptions: resource('prescriptions'),
//   medicines: resource('medicines'),

//   patients: resource('patients'),

//   labTests: resource('lab-tests'),
//   labTestRecords: resource('lab-test-records'),

//   invoices: resource('invoices'),
//   beds: resource('beds'),
//   admissions: resource('admissions'),

//   lowStock: () =>
//     api.get('/erp/medicines/low-stock'),

//   auditLogs: () =>
//     api.get('/erp/audit-logs'),

//   notifications: () =>
//     api.get('/erp/notifications'),

//   markNotificationRead: (id) =>
//     api.put(`/erp/notifications/${id}/read`),

//   staff: (data) =>
//     api.post('/auth/staff', data),
// };export const erpAPI = {
//   dashboard: () => api.get('/erp/dashboard'),

//   departments: resource('departments'),
//   visits: resource('visits'),
//   prescriptions: resource('prescriptions'),
//   medicines: resource('medicines'),

//   patients: resource('patients'),

//   labTests: resource('lab-tests'),
//   labTestRecords: resource('lab-test-records'),

//   invoices: resource('invoices'),
//   beds: resource('beds'),
//   admissions: resource('admissions'),

//   lowStock: () =>
//     api.get('/erp/medicines/low-stock'),

//   auditLogs: () =>
//     api.get('/erp/audit-logs'),

//   notifications: () =>
//     api.get('/erp/notifications'),

//   markNotificationRead: (id) =>
//     api.put(`/erp/notifications/${id}/read`),

//   staff: (data) =>
//     api.post('/auth/staff', data),
// };

// export default erpAPI;
import api from './api';

const resource = (path) => ({
  list: (params) =>
    api.get(`/erp/${path}`, { params }),

  get: (id) =>
    api.get(`/erp/${path}/${id}`),

  create: (data) =>
    api.post(`/erp/${path}`, data),

  update: (id, data) =>
    api.put(`/erp/${path}/${id}`, data),

  remove: (id) =>
    api.delete(`/erp/${path}/${id}`),
});


export const erpAPI = {

  dashboard: () =>
    api.get('/erp/dashboard'),


  departments:
    resource('departments'),

  visits:
    resource('visits'),

  prescriptions:
    resource('prescriptions'),

  medicines:
    resource('medicines'),


  // ⭐ ADD PATIENTS HERE
  patients:
    resource('patients'),


  labTests:
    resource('lab-tests'),

  labTestRecords:
    resource('lab-test-records'),


  invoices:
    resource('invoices'),

  beds:
    resource('beds'),

  admissions:
    resource('admissions'),


  lowStock: () =>
    api.get('/erp/medicines/low-stock'),


  auditLogs: () =>
    api.get('/erp/audit-logs'),


  notifications: () =>
    api.get('/erp/notifications'),


  markNotificationRead: (id) =>
    api.put(
      `/erp/notifications/${id}/read`
    ),


  staff: (data) =>
    api.post('/auth/staff', data),
};


export default erpAPI;