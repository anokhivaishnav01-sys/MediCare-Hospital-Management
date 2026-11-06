import { useState } from "react";
import SidebarLayout from "../../components/layout/SidebarLayout";
import { erpAPI } from "../../services/erpApi";
import toast from "react-hot-toast";
import { UserPlus, ShieldCheck } from "lucide-react";
export default function StaffManagement() {
  const [form, setForm] = useState({
    role: "receptionist",
    password: "Welcome@123",
  });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await erpAPI.staff(form);
      toast.success("Staff account created");
      setForm({ role: "receptionist", password: "Welcome@123" });
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not create staff");
    }
  };
  return (
    <SidebarLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Staff & Roles</h1>
          <p className="text-sm text-gray-500">
            Create controlled staff accounts with role-based access.
          </p>
        </div>
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-primary-50 text-primary-600">
              <ShieldCheck />
            </div>
            <div>
              <h2 className="font-semibold">Create Staff Account</h2>
              <p className="text-xs text-gray-500">
                Admin-only account provisioning.
              </p>
            </div>
          </div>
          <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
            {[
              ["name", "Full Name"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["employeeId", "Employee ID"],
              ["department", "Department"],
              ["password", "Temporary Password"],
            ].map(([k, l]) => (
              <div key={k}>
                <label className="label">{l}</label>
                <input
                  className="input"
                  type={k === "password" ? "password" : "text"}
                  value={form[k] || ""}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  required={["name", "email", "password"].includes(k)}
                />
              </div>
            ))}
            <div>
              <label className="label">Role</label>
              <select
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {[
                  "receptionist",
                  "nurse",
                  "pharmacist",
                  "lab-technician",
                  "accountant",
                  "doctor",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <button className="btn-primary">
                <UserPlus size={17} />
                Create Staff
              </button>
            </div>
          </form>
        </div>
      </div>
    </SidebarLayout>
  );
}
