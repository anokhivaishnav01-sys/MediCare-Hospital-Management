# MediCare Hospital ERP

A full-stack MERN Hospital ERP / Management System designed as an interview-ready portfolio project.

## Technology
- React 18 + Vite
- Tailwind CSS
- Node.js + Express
- MongoDB + Mongoose
- Axios
- JWT access tokens + HTTP-only refresh-token cookies
- bcrypt password hashing
- Helmet, CORS and rate limiting
- Recharts / Lucide / date-fns

## Modules
### Authentication & Security
- Login / registration
- JWT access + refresh token architecture
- HTTP-only refresh cookie
- Password hashing with bcrypt
- Silent token refresh
- Logout / logout-all-devices
- Change password
- Forgot/reset password flow
- Role-based authorization
- Account activation/deactivation
- Rate limiting and security headers

### Roles
- Admin
- Doctor
- Patient
- Receptionist
- Nurse
- Pharmacist
- Lab Technician
- Accountant

### Hospital ERP
- User / staff management
- Department management
- Doctor management
- Patient management
- Appointment scheduling
- OPD / clinical visits
- Medical records
- Prescriptions
- Pharmacy / medicine inventory
- Laboratory tests and orders
- Billing / invoices
- Ward / room / bed management
- IPD admissions and discharge status
- Notifications
- Audit logs
- Dashboard statistics

## Run locally
### 1. Backend
```bash
cd backend
npm install
npm run seed
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

Make sure MongoDB is running locally or update `backend/.env` with a MongoDB Atlas URI.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@medicare.com | admin123 |
| Doctor | doctor@medicare.com | doctor123 |
| Patient | patient@medicare.com | patient123 |
| Receptionist | reception@medicare.com | staff123 |
| Nurse | nurse@medicare.com | staff123 |
| Pharmacist | pharmacy@medicare.com | staff123 |
| Lab Technician | lab@medicare.com | staff123 |
| Accountant | accounts@medicare.com | staff123 |

## Suggested interview demo
1. Login as Admin.
2. Show the Admin dashboard and staff/role management.
3. Open Pharmacy, Laboratory, Billing and Ward/Bed modules.
4. Logout and login as Doctor.
5. Create an OPD visit and prescription; demonstrate recording a patient laboratory test.
6. Logout and login as Patient.
7. Show appointment booking and medical records.
8. Explain JWT + HTTP-only refresh token + RBAC.
9. Explain the hospital workflow: Registration → Appointment → Check-in → Consultation → Prescription/Lab → Billing → Admission/Discharge.

See `PRESENTATION_GUIDE.md` for the complete presentation script.

## Multi-window login behavior

Authentication is intentionally isolated per browser window/tab. The logged-in user and refresh token are stored in `sessionStorage`, while the access token stays in memory. `localStorage` and a shared refresh cookie are not used for the active session.

This means you can run, for example:
- Window 1 → Admin
- Window 2 → Doctor
- Window 3 → Patient

Each window can remain logged in as a different user on the same application URL.

**Security note:** using `sessionStorage` for the refresh token is a deliberate trade-off required for same-origin multi-window session isolation. In a production deployment, consider a BFF/session architecture if strict httpOnly-cookie protection and independent same-origin browser sessions are both required.
