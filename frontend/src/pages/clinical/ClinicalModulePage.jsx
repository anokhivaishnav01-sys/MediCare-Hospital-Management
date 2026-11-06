import { useEffect, useMemo, useState } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import { erpAPI } from '../../services/erpApi';
import { patientAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Stethoscope,
  FileText,
  Save,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

const CONFIG = {
  visits: {
    title: 'Clinical Visits / OPD',
    description:
      'Create and manage outpatient visits and clinical notes.',
    icon: Stethoscope,
  },
  prescriptions: {
    title: 'Prescriptions',
    description:
      'Create prescriptions and review medication orders.',
    icon: FileText,
  },
};

const initialForm = {
  patientId: '',
  chiefComplaint: '',
  symptoms: '',
  diagnosis: '',
  treatment: '',
  notes: '',
  followUpDate: '',
  medicines: '',
};

const ClinicalModulePage = ({ type }) => {
  const config = CONFIG[type];
  const { user } = useAuth();

  const [rows, setRows] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusEdits, setStatusEdits] = useState({});

  const isPharmacist = user?.role === 'pharmacist';
  const isDoctor = user?.role === 'doctor';

  const canCreate =
    type === 'visits' || (type === 'prescriptions' && isDoctor);

  const api = useMemo(
    () =>
      type === 'visits'
        ? erpAPI.visits
        : erpAPI.prescriptions,
    [type],
  );

  const loadRecords = async () => {
    try {
      setLoading(true);
      const response = await api.list();
      setRows(response.data?.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Unable to load ${config?.title || 'records'}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    if (!isDoctor && type !== 'visits') return;

    try {
      const response = await patientAPI.getAll({
        page: 1,
        limit: 100,
      });

      setPatients(response.data?.patients || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to load patients',
      );
    }
  };

  useEffect(() => {
    loadRecords();
  }, [type]);

  useEffect(() => {
    if (canCreate) loadPatients();
  }, [type, canCreate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!form.patientId) {
      toast.error('Please select a patient.');
      return;
    }

    setSaving(true);

    try {
      let data = {
        patientId: form.patientId,
        doctorId: isDoctor ? user._id : undefined,
      };

      if (type === 'visits') {
        data = {
          ...data,
          chiefComplaint:
            form.chiefComplaint.trim(),
          symptoms: form.symptoms.trim(),
          diagnosis: form.diagnosis.trim(),
          treatment: form.treatment.trim(),
          notes: form.notes.trim(),
        };

        if (form.followUpDate) {
          data.followUpDate = form.followUpDate;
        }
      }

      if (type === 'prescriptions') {
        const medicines = (
          form.medicines || ''
        )
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [
              medicine,
              dosage,
              frequency,
              duration,
            ] = line
              .split('|')
              .map((item) => item.trim());

            return {
              medicine,
              dosage,
              frequency,
              duration,
            };
          });

        if (!medicines.length) {
          toast.error('Add at least one medicine.');
          setSaving(false);
          return;
        }

        data = {
          ...data,
          diagnosis: form.diagnosis.trim(),
          medicines,
          notes: form.notes.trim(),
        };
      }

      await api.create(data);

      toast.success(
        `${config.title} saved successfully.`,
      );

      setForm(initialForm);
      await loadRecords();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to save record',
      );
    } finally {
      setSaving(false);
    }
  };

  const updateRecord = async (id, updates) => {
    setUpdatingId(id);

    try {
      await api.update(id, updates);
      toast.success('Record updated successfully.');
      await loadRecords();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to update record',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getPatientName = (row) =>
    row.patientId?.name ||
    row.patientId?.email ||
    row.patientId ||
    'Unknown patient';

  const getDoctorName = (row) =>
    row.doctorId?.name ||
    row.doctorId?.email ||
    row.doctorId ||
    '—';

  if (!config) return null;

  const Icon = config.icon;

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {config.title}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {config.description}
            </p>
          </div>

          <button
            type="button"
            onClick={loadRecords}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {canCreate && (
          <div className="grid lg:grid-cols-[380px_1fr] gap-6">
            <form
              className="card space-y-4"
              onSubmit={handleCreate}
            >
              <h2 className="font-semibold flex items-center gap-2">
                <Icon size={18} />
                New Record
              </h2>

              <div>
                <label className="label">Patient</label>
                <select
                  name="patientId"
                  value={form.patientId}
                  onChange={handleChange}
                  className="input"
                  required
                >
                  <option value="">
                    Select patient
                  </option>

                  {patients.map((patient) => (
                    <option
                      key={patient.userId?._id}
                      value={patient.userId?._id}
                    >
                      #{patient.patientNumber || '—'} -{' '}
                      {patient.userId?.name ||
                        patient.userId?.email}
                    </option>
                  ))}
                </select>

                {!patients.length && (
                  <p className="text-xs text-gray-400 mt-1">
                    No active patients found.
                  </p>
                )}
              </div>

              {type === 'visits' && (
                <>
                  <div>
                    <label className="label">
                      Chief Complaint
                    </label>
                    <input
                      name="chiefComplaint"
                      value={form.chiefComplaint}
                      onChange={handleChange}
                      className="input"
                      placeholder="Reason for visit"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Symptoms
                    </label>
                    <textarea
                      name="symptoms"
                      value={form.symptoms}
                      onChange={handleChange}
                      className="input min-h-20"
                      placeholder="Patient symptoms"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Diagnosis
                    </label>
                    <input
                      name="diagnosis"
                      value={form.diagnosis}
                      onChange={handleChange}
                      className="input"
                      placeholder="Diagnosis"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Treatment
                    </label>
                    <textarea
                      name="treatment"
                      value={form.treatment}
                      onChange={handleChange}
                      className="input min-h-20"
                      placeholder="Treatment plan"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Follow-up Date
                    </label>
                    <input
                      name="followUpDate"
                      type="date"
                      value={form.followUpDate}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Notes</label>
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      className="input min-h-20"
                      placeholder="Clinical notes"
                    />
                  </div>
                </>
              )}

              {type === 'prescriptions' && (
                <>
                  <div>
                    <label className="label">
                      Diagnosis
                    </label>
                    <input
                      name="diagnosis"
                      value={form.diagnosis}
                      onChange={handleChange}
                      className="input"
                      placeholder="Diagnosis"
                    />
                  </div>

                  <div>
                    <label className="label">
                      Medicines
                    </label>
                    <textarea
                      name="medicines"
                      value={form.medicines}
                      onChange={handleChange}
                      className="input min-h-32"
                      placeholder={
                        'One medicine per line:\nParacetamol | 500mg | 1-0-1 | 5 days'
                      }
                      required
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Format: Medicine | Dosage | Frequency |
                      Duration
                    </p>
                  </div>

                  <div>
                    <label className="label">
                      Instructions
                    </label>
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      className="input min-h-20"
                      placeholder="Instructions for patient"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={saving || !patients.length}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {saving ? (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={16} />
                )}
                {saving ? 'Saving...' : 'Save Record'}
              </button>
            </form>

            <RecordsTable
              type={type}
              rows={rows}
              loading={loading}
              getPatientName={getPatientName}
              getDoctorName={getDoctorName}
            />
          </div>
        )}

        {isPharmacist && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={18} />
              <h2 className="font-semibold">
                Prescription Desk
              </h2>
            </div>

            {loading ? (
              <LoadingMessage />
            ) : rows.length === 0 ? (
              <EmptyMessage text="No prescriptions available." />
            ) : (
              <div className="space-y-4">
                {rows.map((row) => {
                  const current =
                    statusEdits[row._id] ||
                    row.status ||
                    'active';

                  return (
                    <div
                      key={row._id}
                      className="border border-gray-100 rounded-xl p-4"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="font-semibold">
                            {getPatientName(row)}
                          </p>
                          <p className="text-sm text-gray-500">
                            Doctor: {getDoctorName(row)}
                          </p>
                          <p className="text-sm mt-2">
                            <strong>Diagnosis:</strong>{' '}
                            {row.diagnosis || '—'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={current}
                            onChange={(e) =>
                              setStatusEdits(
                                (prev) => ({
                                  ...prev,
                                  [row._id]:
                                    e.target.value,
                                }),
                              )
                            }
                            className="input py-2"
                          >
                            <option value="active">
                              Active
                            </option>
                            <option value="dispensed">
                              Dispensed
                            </option>
                            <option value="cancelled">
                              Cancelled
                            </option>
                          </select>

                          <button
                            type="button"
                            disabled={
                              updatingId === row._id
                            }
                            onClick={() =>
                              updateRecord(
                                row._id,
                                {
                                  status: current,
                                },
                              )
                            }
                            className="btn-primary flex items-center gap-2"
                          >
                            <CheckCircle2 size={16} />
                            Update
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid sm:grid-cols-2 gap-2">
                        {(row.medicines || []).map(
                          (medicine, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 rounded-lg p-3 text-sm"
                            >
                              <p className="font-medium">
                                {medicine.medicine}
                              </p>
                              <p className="text-gray-500">
                                {medicine.dosage || '—'} ·{' '}
                                {medicine.frequency || '—'} ·{' '}
                                {medicine.duration || '—'}
                              </p>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {!canCreate && !isPharmacist && (
          <RecordsTable
            type={type}
            rows={rows}
            loading={loading}
            getPatientName={getPatientName}
            getDoctorName={getDoctorName}
          />
        )}
      </div>
    </SidebarLayout>
  );
};

const LoadingMessage = () => (
  <div className="py-10 text-center text-gray-400">
    Loading...
  </div>
);

const EmptyMessage = ({ text }) => (
  <div className="py-10 text-center text-gray-400">
    {text}
  </div>
);

const RecordsTable = ({
  type,
  rows,
  loading,
  getPatientName,
  getDoctorName,
}) => {
  if (loading) {
    return <LoadingMessage />;
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="p-3">Date</th>
            <th className="p-3">Patient</th>
            <th className="p-3">Doctor</th>
            <th className="p-3">Details</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row._id}>
              <td className="p-3 whitespace-nowrap">
                {new Date(
                  row.createdAt ||
                    row.visitDate ||
                    Date.now(),
                ).toLocaleDateString()}
              </td>
              <td className="p-3">
                {getPatientName(row)}
              </td>
              <td className="p-3">
                {getDoctorName(row)}
              </td>
              <td className="p-3">
                {type === 'prescriptions'
                  ? row.diagnosis || '—'
                  : row.diagnosis ||
                    row.chiefComplaint ||
                    '—'}
              </td>
              <td className="p-3 capitalize">
                {row.status || '—'}
              </td>
            </tr>
          ))}

          {!rows.length && (
            <tr>
              <td
                colSpan={5}
                className="p-8 text-center text-gray-400"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClinicalModulePage;
