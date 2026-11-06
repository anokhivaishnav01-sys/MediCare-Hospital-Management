import { useEffect, useState } from "react";
import SidebarLayout from "../../components/layout/SidebarLayout";
import { erpAPI } from "../../services/erpApi";
import toast from "react-hot-toast";

import {
  Trash2,
  Edit3,
  RefreshCw,
  Search,
  Package,
  FlaskConical,
  Building2,
  BedDouble,
  Receipt,
  Activity,
  Save,
  X,
} from "lucide-react";

const configs = {
  departments: {
    title: "Departments",
    icon: Building2,
    api: erpAPI.departments,

    fields: [
      ["name", "Department Name"],
      ["code", "Code"],
      ["description", "Description"],
    ],

    columns: ["name", "code", "description", "isActive"],
  },

  medicines: {
    title: "Pharmacy & Medicines",
    icon: Package,
    api: erpAPI.medicines,

    fields: [
      ["name", "Medicine Name"],
      ["category", "Category"],
      ["manufacturer", "Manufacturer"],
      ["batchNumber", "Batch Number"],
      ["quantity", "Quantity", "number"],
      ["reorderLevel", "Reorder Level", "number"],
      ["purchasePrice", "Purchase Price", "number"],
      ["sellingPrice", "Selling Price", "number"],
      ["expiryDate", "Expiry Date", "date"],
    ],

    columns: [
      "name",
      "category",
      "quantity",
      "reorderLevel",
      "sellingPrice",
      "expiryDate",
    ],
  },

  labTests: {
    title: "Laboratory Tests",
    icon: FlaskConical,
    api: erpAPI.labTests,

    fields: [
      ["name", "Test Name"],
      ["category", "Category"],
      ["price", "Price", "number"],
      ["normalRange", "Normal Range"],
      ["description", "Description"],
    ],

    columns: [
      "name",
      "category",
      "price",
      "normalRange",
      "isActive",
    ],
  },

  beds: {
    title: "Ward & Bed Management",
    icon: BedDouble,
    api: erpAPI.beds,

    fields: [
      ["ward", "Ward"],
      ["roomNumber", "Room Number"],
      ["bedNumber", "Bed Number"],
      ["type", "Type"],
      ["dailyCharge", "Daily Charge", "number"],
    ],

    columns: [
      "ward",
      "roomNumber",
      "bedNumber",
      "type",
      "status",
      "dailyCharge",
    ],
  },

  // =========================
  // BILLING
  // =========================
  invoices: {
    title: "Billing & Invoices",
    icon: Receipt,
    api: erpAPI.invoices,

    fields: [
      ["patientId", "Patient Name"],
      ["discount", "Discount", "number"],
      ["tax", "Tax", "number"],
      ["paymentStatus", "Payment Status"],
      ["paymentMethod", "Payment Method"],
      ["paidAmount", "Paid Amount", "number"],
      ["notes", "Notes"],
    ],

    columns: [
      "invoiceNumber",
      "patientId",
      "total",
      "paidAmount",
      "paymentStatus",
      "paymentMethod",
    ],
  },

  admissions: {
    title: "IPD Admissions",
    icon: Activity,
    api: erpAPI.admissions,

    fields: [
      ["patientId", "Patient ID"],
      ["doctorId", "Doctor ID"],
      ["bedId", "Bed ID"],
      ["reason", "Admission Reason"],
      ["diagnosis", "Diagnosis"],
      ["status", "Status"],
    ],

    columns: [
      "patientId",
      "doctorId",
      "bedId",
      "reason",
      "status",
      "admissionDate",
    ],
  },
};


// ==========================================
// DISPLAY VALUES NICELY
// ==========================================
const pretty = (key, val) => {
  if (
    val === null ||
    val === undefined ||
    val === ""
  ) {
    return "—";
  }

  // If populated object
  if (typeof val === "object") {
    return (
      val.name ||
      val._id ||
      JSON.stringify(val)
    );
  }

  // Date
  if (key.toLowerCase().includes("date")) {
    return new Date(val).toLocaleDateString();
  }

  return String(val);
};


// ==========================================
// MAIN COMPONENT
// ==========================================
export default function ERPModulePage({ type }) {
  const c = configs[type];

  const [rows, setRows] = useState([]);

  // Patient list for Billing dropdown
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");


  // ==========================================
  // LOAD CURRENT MODULE DATA
  // ==========================================
  const load = async () => {
    setLoading(true);

    try {
      const r = await c.api.list();

      setRows(r.data.data || []);
    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          "Unable to load data"
      );
    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // LOAD PATIENTS
  // Only used on Billing page
  // ==========================================
  const loadPatients = async () => {
    try {
      const r = await erpAPI.patients.list();

      setPatients(r.data.data || []);
    } catch (e) {
      console.log(
        "Unable to load patients:",
        e
      );

      toast.error(
        e.response?.data?.message ||
          "Unable to load patients"
      );
    }
  };


  // ==========================================
  // LOAD DATA WHEN PAGE OPENS
  // ==========================================
  useEffect(() => {
    load();

    // Only load patients for Billing
    if (type === "invoices") {
      loadPatients();
    }
  }, [type]);


  // ==========================================
  // SUBMIT FORM
  // ==========================================
  const submit = async (e) => {
    e.preventDefault();

    try {
      // Make a copy
      const submitData = {
        ...form,
      };

      // ======================================
      // BILLING PATIENT
      // If editing, patientId may be an object
      //
      // Example:
      // {
      //   _id: "123",
      //   name: "Sanskar Kaushal"
      // }
      //
      // Backend only needs:
      // patientId: "123"
      // ======================================
      if (
        type === "invoices" &&
        submitData.patientId &&
        typeof submitData.patientId === "object"
      ) {
        submitData.patientId =
          submitData.patientId._id;
      }


      // UPDATE
      if (editing) {
        await c.api.update(
          editing,
          submitData
        );
      }

      // CREATE
      else {
        await c.api.create(
          submitData
        );
      }


      toast.success(
        editing
          ? "Updated successfully"
          : "Created successfully"
      );


      // Clear form
      setForm({});

      // Exit edit mode
      setEditing(null);

      // Reload table
      load();

    } catch (e) {
      console.log(e);

      toast.error(
        e.response?.data?.message ||
          "Operation failed"
      );
    }
  };


  // ==========================================
  // DELETE
  // ==========================================
  const remove = async (id) => {
    if (!confirm("Delete this record?")) {
      return;
    }

    try {
      await c.api.remove(id);

      toast.success("Deleted");

      load();

    } catch (e) {
      toast.error(
        e.response?.data?.message ||
          "Delete failed"
      );
    }
  };


  // ==========================================
  // SEARCH
  // ==========================================
  const visible = rows.filter((r) =>
    JSON.stringify(r)
      .toLowerCase()
      .includes(
        search.toLowerCase()
      )
  );


  const Icon = c.icon;


  // ==========================================
  // TABLE COLUMN LABEL
  // ==========================================
  const getColumnLabel = (column) => {

    // Billing table
    if (
      type === "invoices" &&
      column === "patientId"
    ) {
      return "Patient Name";
    }

    return column;
  };


  return (
    <SidebarLayout>

      <div className="space-y-6">

        {/* =====================================
            HEADER
        ===================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

          <div>

            <h1 className="text-2xl font-bold text-gray-900 font-display">
              {c.title}
            </h1>

            <p className="text-sm text-gray-500">
              Manage hospital operations from one place.
            </p>

          </div>


          <button
            onClick={load}
            className="btn-secondary"
          >
            <RefreshCw size={16} />

            Refresh
          </button>

        </div>


        {/* =====================================
            MAIN GRID
        ===================================== */}
        <div className="grid lg:grid-cols-[360px_1fr] gap-6">


          {/* ===================================
              LEFT FORM
          =================================== */}
          <div className="card">

            <div className="flex items-center justify-between mb-4">

              <h2 className="font-semibold flex items-center gap-2">

                <Icon size={18} />

                {editing
                  ? "Edit Record"
                  : "Add Record"}

              </h2>


              {/* Close editing */}
              {editing && (
                <button
                  onClick={() => {
                    setEditing(null);
                    setForm({});
                  }}
                >
                  <X size={18} />
                </button>
              )}

            </div>


            {/* =================================
                FORM
            ================================= */}
            <form
              onSubmit={submit}
              className="space-y-3"
            >

              {c.fields.map(
                ([key, label, inputType]) => (

                  <div key={key}>

                    <label className="label">
                      {label}
                    </label>


                    {/* =================================
                        BILLING → PATIENT DROPDOWN
                    ================================= */}
                    {type === "invoices" &&
                    key === "patientId" ? (

                      <select
                        className="input"
                        value={
                          form.patientId
                            ? typeof form.patientId ===
                              "object"
                              ? form.patientId._id
                              : form.patientId
                            : ""
                        }
                        onChange={(e) => {

                          setForm({
                            ...form,

                            patientId:
                              e.target.value,
                          });

                        }}
                      >

                        <option value="">
                          Select Patient
                        </option>


                        {patients.map(
                          (patient) => (

                            <option
                              key={patient._id}
                              value={patient._id}
                            >
                              {patient.name}
                            </option>

                          )
                        )}

                      </select>

                    )


                    /* =================================
                        OTHER SELECT FIELDS
                    ================================= */
                    : key === "paymentStatus" ||
                      key === "paymentMethod" ||
                      key === "status" ||
                      key === "type" ? (

                      <select
                        className="input"
                        value={
                          form[key] || ""
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [key]:
                              e.target.value,
                          })
                        }
                      >

                        <option value="">
                          Select
                        </option>


                        {(
                          key === "paymentStatus"

                            ? [
                                "unpaid",
                                "partial",
                                "paid",
                                "refunded",
                              ]

                            : key ===
                              "paymentMethod"

                            ? [
                                "cash",
                                "card",
                                "upi",
                                "insurance",
                                "online",
                              ]

                            : key === "status"

                            ? [
                                "available",
                                "occupied",
                                "maintenance",
                                "admitted",
                                "transferred",
                                "discharged",
                              ]

                            : [
                                "general",
                                "private",
                                "icu",
                                "semi-private",
                              ]

                        ).map((x) => (

                          <option
                            key={x}
                            value={x}
                          >
                            {x}
                          </option>

                        ))}

                      </select>

                    )


                    /* =================================
                        NORMAL INPUT
                    ================================= */
                    : (

                      <input
                        className="input"
                        type={
                          inputType ||
                          "text"
                        }
                        value={
                          form[key] ?? ""
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,

                            [key]:
                              inputType ===
                              "number"
                                ? Number(
                                    e.target.value
                                  )
                                : e.target.value,
                          })
                        }
                      />

                    )}

                  </div>

                )
              )}


              {/* =================================
                  SUBMIT BUTTON
              ================================= */}
              <button
                className="btn-primary w-full"
                type="submit"
              >

                <Save size={16} />

                {editing
                  ? "Update"
                  : "Create"}{" "}
                Record

              </button>

            </form>

          </div>


          {/* ===================================
              RIGHT TABLE
          =================================== */}
          <div className="card">


            {/* =================================
                SEARCH
            ================================= */}
            <div className="flex items-center justify-between gap-3 mb-4">

              <div className="relative flex-1 max-w-md">

                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  className="input pl-9"
                  placeholder="Search records..."
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                />

              </div>


              <span className="text-sm text-gray-500">
                {visible.length} records
              </span>

            </div>


            {/* =================================
                TABLE
            ================================= */}
            <div className="overflow-x-auto">

              <table className="w-full text-sm">

                <thead>

                  <tr className="border-b text-left">

                    {c.columns.map(
                      (column) => (

                        <th
                          className="px-3 py-3 text-xs uppercase text-gray-400"
                          key={column}
                        >
                          {getColumnLabel(
                            column
                          )}
                        </th>

                      )
                    )}

                    <th className="px-3 py-3">
                      Actions
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y">


                  {/* LOADING */}
                  {loading ? (

                    <tr>

                      <td
                        colSpan={
                          c.columns.length +
                          1
                        }
                        className="p-8 text-center"
                      >
                        Loading...
                      </td>

                    </tr>

                  ) : (

                    visible.map((r) => (

                      <tr
                        key={r._id}
                        className="hover:bg-gray-50"
                      >


                        {/* TABLE COLUMNS */}
                        {c.columns.map(
                          (column) => (

                            <td
                              className="px-3 py-3"
                              key={column}
                            >

                              {pretty(
                                column,
                                r[column]
                              )}

                            </td>

                          )
                        )}


                        {/* ACTIONS */}
                        <td className="px-3 py-3">

                          <div className="flex gap-2">


                            {/* EDIT */}
                            <button
                              className="icon-btn"
                              onClick={() => {

                                setEditing(
                                  r._id
                                );

                                setForm(r);

                              }}
                            >
                              <Edit3
                                size={15}
                              />
                            </button>


                            {/* DELETE */}
                            <button
                              className="icon-btn text-red-500"
                              onClick={() =>
                                remove(
                                  r._id
                                )
                              }
                            >
                              <Trash2
                                size={15}
                              />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}


                  {/* NO DATA */}
                  {!loading &&
                    !visible.length && (

                      <tr>

                        <td
                          colSpan={
                            c.columns.length +
                            1
                          }
                          className="p-8 text-center text-gray-400"
                        >
                          No records found.
                        </td>

                      </tr>

                    )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

    </SidebarLayout>
  );
}