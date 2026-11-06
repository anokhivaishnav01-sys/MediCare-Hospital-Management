import { useEffect, useState } from 'react';
import SidebarLayout from '../../components/layout/SidebarLayout';
import { erpAPI } from '../../services/erpApi';
import {
  FileText,
  FlaskConical,
  Receipt,
} from 'lucide-react';

export default function PatientRecords() {
  const [pres, setPres] = useState([]);
  const [labs, setLabs] = useState([]);
  const [bills, setBills] = useState([]);

  useEffect(() => {
    Promise.all([
      erpAPI.prescriptions.list(),
      erpAPI.labTestRecords.list(),
      erpAPI.invoices.list(),
    ])
      .then(([p, l, b]) => {
        setPres(p.data.data || []);
        setLabs(l.data.data || []);
        setBills(b.data.data || []);
      })
      .catch(() => {});
  }, []);

  const Card = ({
    title,
    icon: Icon,
    children,
  }) => (
    <div className="card">
      <h2 className="font-semibold flex items-center gap-2 mb-4">
        <Icon size={18} />
        {title}
      </h2>
      {children}
    </div>
  );

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">
            My Medical Records
          </h1>
          <p className="text-sm text-gray-500">
            Prescriptions, laboratory results and billing
            history.
          </p>
        </div>

        <Card title="Prescriptions" icon={FileText}>
          <div className="space-y-3">
            {pres.map((x) => (
              <div
                key={x._id}
                className="p-3 rounded-xl bg-gray-50"
              >
                <b>
                  {x.diagnosis || 'Consultation'}
                </b>
                <p className="text-xs text-gray-500">
                  Doctor: {x.doctorId?.name || '—'}
                </p>
                <p className="text-sm mt-1">
                  {(x.medicines || [])
                    .map((m) => m.medicine)
                    .join(', ') ||
                    'No medicines recorded'}
                </p>
              </div>
            ))}
            {!pres.length && (
              <p className="text-gray-400">
                No prescriptions.
              </p>
            )}
          </div>
        </Card>

        <Card title="Laboratory Results" icon={FlaskConical}>
          <div className="space-y-2">
            {labs.map((x) => (
              <div
                key={x._id}
                className="p-3 bg-gray-50 rounded-xl"
              >
                <div className="flex justify-between gap-3">
                  <span className="font-medium">
                    {x.testId?.name || 'Laboratory test'}
                  </span>
                  <span className="capitalize">
                    {x.status || 'completed'}
                  </span>
                </div>
                <p className="text-sm mt-1">
                  Result: {x.result || 'Pending'}
                </p>
                {x.remarks && (
                  <p className="text-xs text-gray-500 mt-1">
                    Remarks: {x.remarks}
                  </p>
                )}
              </div>
            ))}
            {!labs.length && (
              <p className="text-gray-400">
                No laboratory results.
              </p>
            )}
          </div>
        </Card>

        <Card title="Billing" icon={Receipt}>
          <div className="space-y-2">
            {bills.map((x) => (
              <div
                key={x._id}
                className="flex justify-between p-3 bg-gray-50 rounded-xl"
              >
                <span>{x.invoiceNumber}</span>
                <span>
                  ₹{x.total} · {x.paymentStatus}
                </span>
              </div>
            ))}
            {!bills.length && (
              <p className="text-gray-400">
                No invoices.
              </p>
            )}
          </div>
        </Card>
      </div>
    </SidebarLayout>
  );
}
