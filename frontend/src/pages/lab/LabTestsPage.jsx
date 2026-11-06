import { useEffect, useState } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import { erpAPI } from '../../services/erpApi';
import { patientAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  FlaskConical,
  Plus,
  Save,
  RefreshCw,
  Trash2,
  Edit3,
  X,
} from 'lucide-react';

const emptyTest = {
  name: '',
  category: '',
  price: '',
  normalRange: '',
  description: '',
};

const emptyRecord = {
  patientId: '',
  testId: '',
  result: '',
  remarks: '',
  status: 'completed',
};

const LabTestsPage = () => {
  const [tests, setTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);

  const [testForm, setTestForm] = useState(emptyTest);
  const [recordForm, setRecordForm] = useState(emptyRecord);

  const [editingTest, setEditingTest] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);

  const [loading, setLoading] = useState(true);
  const [savingTest, setSavingTest] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);

  const loadData = async () => {
    setLoading(true);

    try {
      const [testsRes, patientsRes, recordsRes] =
        await Promise.all([
          erpAPI.labTests.list({ limit: 100 }),
          patientAPI.getAll({
            page: 1,
            limit: 100,
          }),
          erpAPI.labTestRecords.list({
            limit: 100,
          }),
        ]);

      setTests(testsRes.data?.data || []);
      setPatients(patientsRes.data?.patients || []);
      setRecords(recordsRes.data?.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to load laboratory data',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveTest = async (event) => {
    event.preventDefault();

    if (!testForm.name.trim()) {
      toast.error('Enter a laboratory test name.');
      return;
    }

    setSavingTest(true);

    try {
      const payload = {
        name: testForm.name.trim(),
        category: testForm.category.trim(),
        price: Number(testForm.price) || 0,
        normalRange: testForm.normalRange.trim(),
        description: testForm.description.trim(),
      };

      if (editingTest) {
        await erpAPI.labTests.update(
          editingTest,
          payload,
        );
        toast.success('Laboratory test updated.');
      } else {
        await erpAPI.labTests.create(payload);
        toast.success('Laboratory test added.');
      }

      setTestForm(emptyTest);
      setEditingTest(null);
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to save laboratory test',
      );
    } finally {
      setSavingTest(false);
    }
  };

  const deleteTest = async (id) => {
    if (!window.confirm('Delete this laboratory test?')) {
      return;
    }

    try {
      await erpAPI.labTests.remove(id);
      toast.success('Laboratory test deleted.');
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to delete laboratory test',
      );
    }
  };

  const saveRecord = async (event) => {
    event.preventDefault();

    if (!recordForm.patientId) {
      toast.error('Please select a patient.');
      return;
    }

    if (!recordForm.testId) {
      toast.error('Please select a laboratory test.');
      return;
    }

    setSavingRecord(true);

    try {
      const payload = {
        patientId: recordForm.patientId,
        testId: recordForm.testId,
        result: recordForm.result.trim(),
        remarks: recordForm.remarks.trim(),
        status: recordForm.status,
      };

      if (editingRecord) {
        await erpAPI.labTestRecords.update(
          editingRecord,
          payload,
        );
        toast.success('Lab test record updated.');
      } else {
        await erpAPI.labTestRecords.create(payload);
        toast.success('Lab test record saved.');
      }

      setRecordForm(emptyRecord);
      setEditingRecord(null);
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to save lab test record',
      );
    } finally {
      setSavingRecord(false);
    }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm('Delete this patient lab record?')) {
      return;
    }

    try {
      await erpAPI.labTestRecords.remove(id);
      toast.success('Lab record deleted.');
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to delete lab record',
      );
    }
  };

  const getPatientLabel = (patient) => {
    const name =
      patient.userId?.name ||
      patient.userId?.email ||
      'Unknown patient';

    return `#${patient.patientNumber || '—'} - ${name}`;
  };

  const getRecordPatient = (record) => {
    const patient = record.patientId;
    const name =
      patient?.userId?.name ||
      patient?.userId?.email ||
      'Unknown patient';

    return `#${patient?.patientNumber || '—'} - ${name}`;
  };

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-display">
              Laboratory Tests
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage test definitions and record patient
              laboratory results.
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid xl:grid-cols-2 gap-6">
          {/* Test definition */}
          <form
            onSubmit={saveTest}
            className="card space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2">
                <FlaskConical size={18} />
                {editingTest
                  ? 'Edit Laboratory Test'
                  : 'Add Laboratory Test'}
              </h2>

              {editingTest && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTest(null);
                    setTestForm(emptyTest);
                  }}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div>
              <label className="label">Test Name</label>
              <input
                className="input"
                value={testForm.name}
                onChange={(e) =>
                  setTestForm({
                    ...testForm,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Blood Test"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <input
                  className="input"
                  value={testForm.category}
                  onChange={(e) =>
                    setTestForm({
                      ...testForm,
                      category: e.target.value,
                    })
                  }
                  placeholder="e.g. Hematology"
                />
              </div>

              <div>
                <label className="label">Price</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={testForm.price}
                  onChange={(e) =>
                    setTestForm({
                      ...testForm,
                      price: e.target.value,
                    })
                  }
                  placeholder="500"
                />
              </div>
            </div>

            <div>
              <label className="label">Normal Range</label>
              <input
                className="input"
                value={testForm.normalRange}
                onChange={(e) =>
                  setTestForm({
                    ...testForm,
                    normalRange: e.target.value,
                  })
                }
                placeholder="e.g. 4.5 - 11.0"
              />
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                className="input min-h-20"
                value={testForm.description}
                onChange={(e) =>
                  setTestForm({
                    ...testForm,
                    description: e.target.value,
                  })
                }
                placeholder="Test description"
              />
            </div>

            <button
              type="submit"
              disabled={savingTest}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {savingTest ? (
                <RefreshCw
                  size={16}
                  className="animate-spin"
                />
              ) : editingTest ? (
                <Save size={16} />
              ) : (
                <Plus size={16} />
              )}
              {savingTest
                ? 'Saving...'
                : editingTest
                  ? 'Update Test'
                  : 'Add Test'}
            </button>
          </form>

          {/* Patient result record */}
          <form
            onSubmit={saveRecord}
            className="card space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold flex items-center gap-2">
                <FlaskConical size={18} />
                {editingRecord
                  ? 'Edit Patient Lab Record'
                  : 'Record Patient Lab Test'}
              </h2>

              {editingRecord && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRecord(null);
                    setRecordForm(emptyRecord);
                  }}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div>
              <label className="label">Patient</label>
              <select
                className="input"
                value={recordForm.patientId}
                onChange={(e) =>
                  setRecordForm({
                    ...recordForm,
                    patientId: e.target.value,
                  })
                }
                required
              >
                <option value="">
                  Select patient
                </option>
                {patients.map((patient) => (
                  <option
                    key={patient._id}
                    value={patient._id}
                  >
                    {getPatientLabel(patient)}
                  </option>
                ))}
              </select>

              <p className="text-xs text-gray-400 mt-1">
                Patient ID is generated automatically when
                the patient is registered.
              </p>
            </div>

            <div>
              <label className="label">
                Laboratory Test
              </label>
              <select
                className="input"
                value={recordForm.testId}
                onChange={(e) =>
                  setRecordForm({
                    ...recordForm,
                    testId: e.target.value,
                  })
                }
                required
              >
                <option value="">
                  Select laboratory test
                </option>
                {tests.map((test) => (
                  <option
                    key={test._id}
                    value={test._id}
                  >
                    {test.name}
                    {test.price
                      ? ` - ₹${test.price}`
                      : ''}
                  </option>
                ))}
              </select>

              {!tests.length && (
                <p className="text-xs text-red-500 mt-1">
                  Add a laboratory test first.
                </p>
              )}
            </div>

            <div>
              <label className="label">Result</label>
              <textarea
                className="input min-h-24"
                value={recordForm.result}
                onChange={(e) =>
                  setRecordForm({
                    ...recordForm,
                    result: e.target.value,
                  })
                }
                placeholder="Enter test result"
              />
            </div>

            <div>
              <label className="label">Remarks</label>
              <textarea
                className="input min-h-20"
                value={recordForm.remarks}
                onChange={(e) =>
                  setRecordForm({
                    ...recordForm,
                    remarks: e.target.value,
                  })
                }
                placeholder="Additional remarks"
              />
            </div>

            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={recordForm.status}
                onChange={(e) =>
                  setRecordForm({
                    ...recordForm,
                    status: e.target.value,
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="completed">
                  Completed
                </option>
              </select>
            </div>

            <button
              type="submit"
              disabled={
                savingRecord ||
                !patients.length ||
                !tests.length
              }
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {savingRecord ? (
                <RefreshCw
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Save size={16} />
              )}
              {savingRecord
                ? 'Saving...'
                : editingRecord
                  ? 'Update Record'
                  : 'Save Lab Record'}
            </button>
          </form>
        </div>

        {/* Test definitions */}
        <div className="card overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">
              Available Laboratory Tests
            </h2>
            <span className="text-sm text-gray-500">
              {tests.length} tests
            </span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-gray-400">
              Loading...
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-3">Test</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">
                    Normal Range
                  </th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tests.map((test) => (
                  <tr key={test._id}>
                    <td className="p-3 font-medium">
                      {test.name}
                    </td>
                    <td className="p-3">
                      {test.category || '—'}
                    </td>
                    <td className="p-3">
                      ₹{test.price || 0}
                    </td>
                    <td className="p-3">
                      {test.normalRange || '—'}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => {
                            setEditingTest(test._id);
                            setTestForm({
                              name: test.name || '',
                              category:
                                test.category || '',
                              price:
                                test.price ?? '',
                              normalRange:
                                test.normalRange || '',
                              description:
                                test.description || '',
                            });
                          }}
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          className="icon-btn text-red-500"
                          onClick={() =>
                            deleteTest(test._id)
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!tests.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-gray-400"
                    >
                      No laboratory tests added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Patient lab records */}
        <div className="card overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">
              Patient Laboratory Records
            </h2>
            <span className="text-sm text-gray-500">
              {records.length} records
            </span>
          </div>

          {loading ? (
            <div className="py-10 text-center text-gray-400">
              Loading...
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-3">Patient ID</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Test</th>
                  <th className="p-3">Result</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {records.map((record) => (
                  <tr key={record._id}>
                    <td className="p-3 font-semibold text-blue-700">
                      {record.patientId?.patientNumber ||
                        '—'}
                    </td>
                    <td className="p-3">
                      {record.patientId?.userId?.name ||
                        '—'}
                    </td>
                    <td className="p-3">
                      {record.testId?.name || '—'}
                    </td>
                    <td className="p-3 max-w-xs">
                      {record.result || '—'}
                    </td>
                    <td className="p-3 capitalize">
                      {record.status || '—'}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {record.testedAt
                        ? new Date(
                            record.testedAt,
                          ).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => {
                            setEditingRecord(record._id);
                            setRecordForm({
                              patientId:
                                record.patientId?._id ||
                                '',
                              testId:
                                record.testId?._id ||
                                '',
                              result:
                                record.result || '',
                              remarks:
                                record.remarks || '',
                              status:
                                record.status ||
                                'completed',
                            });
                          }}
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          className="icon-btn text-red-500"
                          onClick={() =>
                            deleteRecord(record._id)
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!records.length && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-gray-400"
                    >
                      No patient laboratory records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default LabTestsPage;
