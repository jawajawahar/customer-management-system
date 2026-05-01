import { useState } from "react";
import toast from "react-hot-toast";
import { bulkUpload } from "../services/api";

export default function BulkUpload({ onClose }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const fileExt = selectedFile.name.split(".").pop().toLowerCase();
    if (["csv", "xlsx", "xls"].includes(fileExt)) {
      setFile(selectedFile);
    } else {
      toast.error("Only CSV or Excel files allowed");
      e.target.value = null;
    }
  };

  const handleUpload = async () => {
    if (!file) return toast.error("Please select a file");
    setLoading(true);
    try {
      const res = await bulkUpload(file);
      toast.success(res.data);
      onClose();
    } catch (err) {
      const msg = err.response?.data || "Upload failed";
      toast.error(
        typeof msg === "string" ? msg : "Check for duplicate NICs in your file",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-bold">Bulk Create Customers</h2>
      <input
        type="file"
        onChange={handleFileChange}
        accept=".csv, .xlsx, .xls"
        className="border p-2 w-full"
      />
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 border rounded">
          Cancel
        </button>
        <button
          onClick={handleUpload}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </div>
  );
}
