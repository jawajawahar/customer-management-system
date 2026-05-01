import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function AddCustomer({ customer, onSave, onClose }) {
  const [form, setForm] = useState({
    name: "",
    nic: "",
    dob: "",
    mobiles: [""],
    addresses: [{ line1: "", line2: "", city: "", country: "" }],
  });

  useEffect(() => {
    if (customer) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        ...customer,
        mobiles: customer.mobiles || [""],
        addresses:
          customer.addresses?.length > 0
            ? customer.addresses
            : [{ line1: "", line2: "", city: "", country: "" }],
      });
    }
  }, [customer]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const updateAddress = (i, field, val) => {
    const arr = [...form.addresses];
    arr[i][field] = val;
    setForm({ ...form, addresses: arr });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Mandatory Check
    if (!form.name || !form.nic || !form.dob) {
      toast.error("Name, NIC, and DOB are required!");
      return;
    }

    // 2. Clean the data to match CustomerRequestDTO
    const payload = {
      name: form.name.trim(),
      nic: form.nic.trim(),
      dob: form.dob, // Must be YYYY-MM-DD
      mobiles: form.mobiles.filter((m) => m.trim() !== ""),
      // CRITICAL: Only send addresses if line1, city, and country are filled
      addresses: form.addresses
        .filter((a) => a.line1.trim() !== "" && a.city.trim() !== "")
        .map((a) => ({
          line1: a.line1.trim(),
          line2: a.line2?.trim() || "",
          city: a.city.trim(), // MUST exist in your MariaDB 'cities' table
          country: a.country.trim(), // MUST exist in your MariaDB 'countries' table
        })),
    };

    console.log("Sending Payload:", payload); // Check this in your browser console!

    try {
      await onSave(payload);
    } catch (err) {
      // This will show you exactly what the backend didn't like[cite: 1]
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data ||
        "Server rejected the data";
      toast.error(`Error: ${serverMessage}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 max-h-[75vh] overflow-y-auto p-4 bg-white"
    >
      <div>
        <label className="block text-sm font-bold">Full Name *</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          placeholder="John Doe"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-bold">NIC Number (Unique) *</label>
        <input
          name="nic"
          value={form.nic}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          placeholder="123456789V"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-bold">Date of Birth *</label>
        <input
          type="date"
          name="dob"
          value={form.dob}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          required
        />
      </div>

      <div className="bg-gray-50 p-3 rounded border">
        <h3 className="font-bold border-b mb-3">Addresses (Optional)</h3>
        {form.addresses.map((a, i) => (
          <div key={i} className="space-y-2 mb-4 p-2 border-b">
            <input
              placeholder="Address Line 1"
              value={a.line1}
              onChange={(e) => updateAddress(i, "line1", e.target.value)}
              className="border w-full p-2 rounded text-sm"
            />
            <div className="flex gap-2">
              <input
                placeholder="City"
                value={a.city}
                onChange={(e) => updateAddress(i, "city", e.target.value)}
                className="border w-1/2 p-2 rounded text-sm"
              />
              <input
                placeholder="Country"
                value={a.country}
                onChange={(e) => updateAddress(i, "country", e.target.value)}
                className="border w-1/2 p-2 rounded text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-gray-600 hover:underline"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded font-bold shadow-md"
        >
          Save Customer
        </button>
      </div>
    </form>
  );
}
