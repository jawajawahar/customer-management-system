import { useNavigate } from "react-router-dom";

export default function CustomerTable({ customers }) {
  const navigate = useNavigate();

  return (
    <table className="w-full border mt-4">
      <thead className="bg-gray-200">
        <tr>
          <th>Name</th>
          <th>NIC</th>
          <th>DOB</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {customers.map((c) => (
          <tr key={c.id} className="text-center border-t">
            <td>{c.name}</td>
            <td>{c.nic}</td>
            <td>{c.dob}</td>
            <td>
              <button
                onClick={() => navigate(`/edit/${c.id}`)}
                className="bg-yellow-500 px-2 py-1 text-white"
              >
                Edit
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
