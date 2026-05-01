import { useEffect, useState } from "react";
import { getCustomer } from "../services/api";
import { useParams } from "react-router-dom";

export default function ViewCustomer() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    getCustomer(id).then((res) => setCustomer(res.data));
  }, [id]);

  if (!customer) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Customer Details</h1>

      <p>
        <b>Name:</b> {customer.name}
      </p>
      <p>
        <b>NIC:</b> {customer.nic}
      </p>
      <p>
        <b>DOB:</b> {customer.dob}
      </p>

      <h3 className="mt-3 font-semibold">Mobiles</h3>
      {customer.mobiles?.map((m, i) => (
        <p key={i}>{m}</p>
      ))}

      <h3 className="mt-3 font-semibold">Addresses</h3>
      {customer.addresses?.map((a, i) => (
        <p key={i}>
          {a.line1}, {a.city}, {a.country}
        </p>
      ))}

      <h3 className="mt-3 font-semibold">Family Members</h3>
      {customer.familyMembers?.map((f, i) => (
        <p key={i}>{f.name}</p>
      ))}
    </div>
  );
}
