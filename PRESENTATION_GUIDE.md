# Hospital ERP — Interview Presentation Guide

## 1. Title
**MediCare Hospital ERP — Full-Stack MERN Hospital Management & Operations Platform**

## 2. Problem Statement
Hospitals manage patients, appointments, doctors, clinical records, pharmacy, laboratory, billing and inpatient operations. The ERP centralizes these workflows into one role-based platform.

## 3. Objectives
- Centralize hospital operations
- Reduce manual data handling
- Provide secure role-based access
- Maintain digital medical records
- Connect clinical, pharmacy, lab and billing workflows
- Provide operational dashboards and auditability

## 4. Technology Stack
React, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose, Axios, JWT, bcrypt, Helmet, rate limiting.

## 5. Architecture
React UI → Axios → Express REST API → Authentication/Authorization Middleware → Controllers → Mongoose Models → MongoDB.

## 6. Authentication Demo
Explain:
- Password is hashed with bcrypt.
- Login issues a short-lived access token.
- Refresh token is stored in an HTTP-only cookie.
- Backend middleware validates identity and role.
- Admin provisions staff accounts.
- Password reset invalidates previous refresh sessions.

## 7. Role Demo
Show one short screen for each:
- Admin: complete administration
- Doctor: appointments, OPD and prescriptions
- Receptionist: patient and appointment desk
- Nurse: patient/visit and bed operations
- Pharmacist: medicines and prescriptions
- Lab Technician: laboratory tests and patient laboratory records
- Accountant: billing
- Patient: appointments and personal medical records

## 8. Main Hospital Workflow
Patient Registration → Appointment → Check-in → Doctor Consultation → Diagnosis → Prescription/Lab → Pharmacy/Lab → Billing → Admission/Discharge → Follow-up.

## 9. ERP Modules
Departments, staff, patients, doctors, appointments, OPD, prescriptions, pharmacy, laboratory, billing, wards/beds, IPD admissions, notifications, audit logs and analytics.

## 10. Security
Mention RBAC, JWT, HTTP-only cookies, bcrypt, rate limiting, Helmet, CORS, active-account checks, token rotation/revocation and protected API routes.

## 11. Database Discussion
Important collections:
- Users
- Doctors
- Patients
- Appointments
- Departments
- Visits
- Prescriptions
- Medicines
- LabTests
- LabTestRecords
- Invoices
- Beds
- Admissions
- Notifications
- AuditLogs

## 12. Closing
“This project demonstrates how I designed a modular MERN application where authentication, authorization, clinical workflows and administrative ERP modules work together through REST APIs and MongoDB.”
