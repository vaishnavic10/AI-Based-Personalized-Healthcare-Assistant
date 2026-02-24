import React, { useState } from "react";

const UserForm = ({ onSubmit }: { onSubmit?: (data: any) => void }) => {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    country: "",
    city: "",
    pincode: "",
    region: "",
  });

  const [autoRegion, setAutoRegion] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const response = await fetch("/api/diet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await response.json();
    setAutoRegion(data.region);

    if (onSubmit) onSubmit({ ...formData, region: data.region });
  };

  return (
    <div className="p-6 bg-white shadow-md rounded-2xl max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-center">User Information</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        />

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        />

        <select
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <select
          name="country"
          value={formData.country}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        >
          <option value="">Select Country</option>
          <option value="India">India</option>
          <option value="USA">USA</option>
          <option value="UK">UK</option>
          <option value="Other">Other</option>
        </select>

        <input
          type="text"
          name="city"
          placeholder="City"
          value={formData.city}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        />

        <input
          type="text"
          name="pincode"
          placeholder="Pincode (optional)"
          value={formData.pincode}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <select
          name="region"
          value={formData.region}
          onChange={handleChange}
          className="border p-2 rounded"
        >
          <option value="">Select Region (if city not recognized)</option>
          <option value="North">North</option>
          <option value="South">South</option>
          <option value="East">East</option>
          <option value="West">West</option>
          <option value="Other">Other</option>
        </select>

        <button type="submit" className="bg-blue-600 text-white p-2 rounded">
          Submit
        </button>
      </form>

      {autoRegion && (
        <p className="mt-4 text-center text-green-600 font-medium">
          Automatically detected region: {autoRegion}
        </p>
      )}
    </div>
  );
};

export default UserForm;
