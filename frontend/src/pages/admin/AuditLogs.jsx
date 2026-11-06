import { useEffect, useState } from "react";
import SidebarLayout from "../../components/layout/SidebarLayout";
import { erpAPI } from "../../services/erpApi";
import { ShieldAlert } from "lucide-react";
export default function AuditLogs() {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    erpAPI.auditLogs().then((r) => setRows(r.data.data || []));
  }, []);
  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-sm text-gray-500">
            Track administrative and clinical system activity.
          </p>
        </div>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="p-3">User</th>
                <th className="p-3">Action</th>
                <th className="p-3">Module</th>
                <th className="p-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r._id}>
                  <td className="p-3">{r.userId?.name || "System"}</td>
                  <td className="p-3 flex items-center gap-2">
                    <ShieldAlert size={14} />
                    {r.action}
                  </td>
                  <td className="p-3">{r.module || "—"}</td>
                  <td className="p-3">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <p className="p-8 text-center text-gray-400">
              No audit activity yet.
            </p>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
