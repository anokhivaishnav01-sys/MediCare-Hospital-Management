import { useEffect, useState } from "react";
import SidebarLayout from "../../components/layout/SidebarLayout";
import StatCard from "../../components/common/StatCard";
import {
  Users,
  Calendar,
  Activity,
  Package,
  FlaskConical,
  Receipt,
} from "lucide-react";
import { erpAPI } from "../../services/erpApi";
export default function StaffDashboard() {
  const [s, setS] = useState({});
  useEffect(() => {
    erpAPI
      .dashboard()
      .then((r) => setS(r.data.stats || {}))
      .catch(() => {});
  }, []);
  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Hospital Operations Dashboard</h1>
          <p className="text-sm text-gray-500">
            Welcome to the clinical operations workspace.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Patients"
            value={s.patients || 0}
            icon={Users}
            color="teal"
          />
          <StatCard
            title="Appointments"
            value={s.appointments || 0}
            icon={Calendar}
            color="blue"
          />
          <StatCard
            title="Active Admissions"
            value={s.admissions || 0}
            icon={Activity}
            color="purple"
          />
          <StatCard
            title="Medicines"
            value={s.medicines || 0}
            icon={Package}
            color="green"
          />
          <StatCard
            title="Lab Test Records"
            value={s.labTestRecords || 0}
            icon={FlaskConical}
            color="yellow"
          />
          <StatCard
            title="Invoices"
            value={s.invoices || 0}
            icon={Receipt}
            color="blue"
          />
        </div>
        <div className="card">
          <h2 className="font-semibold mb-3">Role-based access</h2>
          <p className="text-sm text-gray-500">
            This account is provisioned by an administrator. The navigation
            shown in the sidebar is controlled by the assigned staff role.
          </p>
        </div>
      </div>
    </SidebarLayout>
  );
}
