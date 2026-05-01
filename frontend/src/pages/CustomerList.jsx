import { useState, useEffect } from "react";
import { Plus, Upload, RefreshCw, Search, Eye, Edit3 } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../components/Modal";
import AddCustomer from "./AddCustomer";
import BulkUpload from "./BulkUpload";
import BulkUpdate from "./BulkUpdate";
// import CustomerView from "./CustomerView"; // New component for the 'Eye' button
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  searchCustomers,
} from "../services/api";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showView, setShowView] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔄 Fetch Logic - Maps to your Backend Pagination/Search
  const fetchCustomers = async (query = "") => {
    setLoading(true);
    try {
      const res = query
        ? await searchCustomers(query, query)
        : await getCustomers();
      // res.data.content handles the Pageable object from Spring Boot
      setCustomers(res.data.content || []);
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
      toast.error("Failed to load customers from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers();
  }, []);

  // 💾 Save Logic - Handles both Create and Update
  const handleSave = async (formData) => {
    try {
      if (editing) {
        await updateCustomer(editing.id, formData);
        toast.success("Customer updated successfully");
      } else {
        await createCustomer(formData);
        toast.success("Customer created successfully");
      }
      setShowForm(false);
      setEditing(null);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data || "Save failed. Check NIC uniqueness.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 font-sans">
              Customer Directory
            </h1>
            <p className="text-gray-500">
              Manage your client base and their details.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition shadow-sm font-medium"
            >
              <Upload size={18} /> Bulk Upload
            </button>
            <button
              onClick={() => setShowBulkUpdate(true)}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition shadow-sm font-medium"
            >
              <RefreshCw size={18} /> Bulk Update
            </button>
            <button
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
              className="flex items-center gap-2 bg-blue-600 px-4 py-2 rounded-lg text-white hover:bg-blue-700 transition shadow-md font-bold"
            >
              <Plus size={18} /> Add Customer
            </button>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="relative mb-6">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search by name, NIC, or email..."
            className="w-full pl-10 pr-4 py-3 border-none rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              fetchCustomers(e.target.value);
            }}
          />
        </div>

        {/* DATA TABLE */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">NIC</th>
                <th className="px-6 py-4">Contact & Location</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-20 text-gray-400 animate-pulse font-medium"
                  >
                    Synchronizing with Database...
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold uppercase">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">{c.name}</p>
                          <p className="text-xs text-gray-500 italic font-medium">
                            DOB: {c.dob}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-gray-600 font-semibold">
                      {c.nic}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700 font-medium">
                        {c.mobiles?.[0] || "No Mobile"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {c.addresses?.[0]?.city || "Location N/A"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => {
                            setEditing(c);
                            setShowView(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                          title="View Full Profile"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setEditing(c);
                            setShowForm(true);
                          }}
                          className="p-2 text-amber-600 hover:bg-amber-100 rounded-lg transition"
                          title="Edit Profile"
                        >
                          <Edit3 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-10 text-gray-400 italic"
                  >
                    No customers found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CONTROLS */}

      {/* 1. Add/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? "Update Profile" : "Create New Customer"}
      >
        <AddCustomer
          customer={editing}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      </Modal>

      {/* 2. View Only Modal */}
      <Modal
        isOpen={showView}
        onClose={() => setShowView(false)}
        title="Customer Profile Details"
      >
        <CustomerView customer={editing} onClose={() => setShowView(false)} />
      </Modal>

      {/* 3. Bulk Upload Modal */}
      <Modal
        isOpen={showUpload}
        onClose={() => {
          setShowUpload(false);
          fetchCustomers();
        }}
        title="Excel/CSV Bulk Import"
      >
        <BulkUpload
          onClose={() => {
            setShowUpload(false);
            fetchCustomers();
          }}
        />
      </Modal>

      {/* 4. Bulk Update Modal */}
      <Modal
        isOpen={showBulkUpdate}
        onClose={() => {
          setShowBulkUpdate(false);
          fetchCustomers();
        }}
        title="System Data Sync"
      >
        <BulkUpdate
          onClose={() => {
            setShowBulkUpdate(false);
            fetchCustomers();
          }}
        />
      </Modal>
    </div>
  );
}
