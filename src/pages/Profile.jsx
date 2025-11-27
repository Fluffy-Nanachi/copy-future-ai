import React, { useState, useEffect } from "react";
import { useProfile } from "../context/ProfileContext";
import supabase from "../supabase-client";
import DefaultAvatar from "../assets/default-avatar.png";
import Navbar from "../components/Navbar";
import Swal from "sweetalert2";

export default function Profile() {
  const { profile, setProfile, loading } = useProfile();
  const [pfpFile, setPfpFile] = useState(null);

  // Editable fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [shippingList, setShippingList] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      fetchShippingAddresses();
    }
  }, [profile]);

  const fetchShippingAddresses = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from("shipping_addresses")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false });
    if (data) setShippingList(data);
  };

  if (loading || !profile)
    return <p className="text-center mt-10">Loading profile...</p>;

  // Upload profile picture
  const handleUploadPFP = async () => {
    if (!pfpFile) return;
    try {
      const formData = new FormData();
      formData.append("file", pfpFile);
      formData.append("upload_preset", "unsigned_preset");

      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dgtqkxsnp/image/upload",
        { method: "POST", body: formData }
      );
      const data = await res.json();
      const url = data.secure_url;

      const { data: updated, error } = await supabase
        .from("profiles")
        .update({ profile_image_url: url })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(updated);

      Swal.fire("Success!", "Profile picture updated.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to upload profile picture.", "error");
    }
  };

  // Update full name
  const handleUpdateName = async () => {
    if (!fullName)
      return Swal.fire("Oops!", "Full name cannot be empty.", "warning");
    try {
      const { data: updated, error } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(updated);
      Swal.fire("Success!", "Full name updated.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to update name.", "error");
    }
  };

  // Save new shipping address
  const handleSaveAddress = async () => {
    if (!fullName || !phone || !address) {
      return Swal.fire("Oops!", "Please fill all fields.", "warning");
    }

    try {
      const { data, error } = await supabase
        .from("shipping_addresses")
        .insert([
          {
            user_id: profile.id,
            username: profile.full_name || "User",
            full_name: fullName,
            phone_number: phone,
            shipping_address: address,
          },
        ])
        .select();

      if (error) throw error;

      setShippingList([data[0], ...shippingList]);
      setPhone("");
      setAddress("");
      Swal.fire("Success!", "Shipping address added.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to add address.", "error");
    }
  };

  const handleDeleteAddress = (id) => {
    setDeleteId(id);
    document.getElementById("deleteModal").showModal();
  };

  const handleConfirmDelete = async () => {
    try {
      const { error } = await supabase
        .from("shipping_addresses")
        .delete()
        .eq("id", deleteId);
      if (error) throw error;
      setShippingList(shippingList.filter((a) => a.id !== deleteId));
      Swal.fire("Deleted!", "Address removed.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to delete address.", "error");
    }
    document.getElementById("deleteModal").close();
  };

  const handleEditAddress = (addr) => {
    setEditData(addr);
    document.getElementById("editModal").showModal();
  };

  const handleSaveEdit = async () => {
    try {
      const { error } = await supabase
        .from("shipping_addresses")
        .update({
          full_name: editData.full_name,
          phone_number: editData.phone_number,
          shipping_address: editData.shipping_address,
        })
        .eq("id", editData.id);

      if (error) throw error;
      setShippingList(
        shippingList.map((a) => (a.id === editData.id ? editData : a))
      );
      Swal.fire("Success!", "Address updated.", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to update address.", "error");
    }
    document.getElementById("editModal").close();
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="max-w-3xl mx-auto p-6 mt-10 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6">
          Welcome, {profile.full_name || "User"}!
        </h1>

        {/* Profile Picture & Name */}
        <div className="flex flex-col items-center mb-6 space-y-3">
          <img
            src={profile.profile_image_url || DefaultAvatar}
            alt="profile"
            className="w-28 h-28 rounded-full object-cover border-4 border-pink-300"
          />
          <input type="file" onChange={(e) => setPfpFile(e.target.files[0])} />
          <button
            className="btn btn-sm btn-pink-500"
            onClick={handleUploadPFP}
            disabled={!pfpFile}
          >
            Upload
          </button>

          <div className="flex gap-2 mt-3 items-center">
            <input
              type="text"
              className="input input-bordered"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <button
              className="btn btn-sm btn-primary"
              onClick={handleUpdateName}
            >
              Update Name
            </button>
          </div>
        </div>

        {/* Add Shipping Address */}
        <div className="space-y-3 mb-6">
          <h2 className="text-xl font-semibold">Add Shipping Address</h2>
          <input
            type="text"
            placeholder="Full Name"
            className="input input-bordered w-full"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Phone Number"
            className="input input-bordered w-full"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <textarea
            placeholder="Shipping Address"
            className="textarea textarea-bordered w-full"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button
            className="btn btn-primary w-full"
            onClick={handleSaveAddress}
          >
            Save Address
          </button>
        </div>

        {/* Shipping List */}
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Your Shipping Addresses</h2>
          {shippingList.length === 0 && <p>No addresses added yet.</p>}
          {shippingList.map((addr) => (
            <div
              key={addr.id}
              className="p-3 border rounded-lg shadow-sm  flex flex-col gap-2"
            >
              <p>
                <strong>Username:</strong> {addr.username}
              </p>
              <p>
                <strong>Full Name:</strong> {addr.full_name}
              </p>
              <p>
                <strong>Phone:</strong> {addr.phone_number}
              </p>
              <p>
                <strong>Address:</strong> {addr.shipping_address}
              </p>
              <div className="flex gap-2 mt-2">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => handleEditAddress(addr)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-error"
                  onClick={() => handleDeleteAddress(addr.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DELETE MODAL */}
      <dialog id="deleteModal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg text-center">Delete Address?</h3>
          <p className="text-center mt-2">This action cannot be undone.</p>
          <div className="flex justify-center gap-4 mt-6">
            <button className="btn btn-error" onClick={handleConfirmDelete}>
              Delete
            </button>
            <button
              className="btn"
              onClick={() => document.getElementById("deleteModal").close()}
            >
              Cancel
            </button>
          </div>
        </div>
      </dialog>

      {/* EDIT MODAL */}
      <dialog id="editModal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg text-center mb-4">Edit Address</h3>
          <div className="space-y-3">
            <input
              className="input input-bordered w-full"
              value={editData?.full_name || ""}
              onChange={(e) =>
                setEditData({ ...editData, full_name: e.target.value })
              }
              placeholder="Full name"
            />
            <input
              className="input input-bordered w-full"
              value={editData?.phone_number || ""}
              onChange={(e) =>
                setEditData({ ...editData, phone_number: e.target.value })
              }
              placeholder="Phone number"
            />
            <textarea
              className="textarea textarea-bordered w-full"
              value={editData?.shipping_address || ""}
              onChange={(e) =>
                setEditData({ ...editData, shipping_address: e.target.value })
              }
              placeholder="Shipping address"
            ></textarea>
          </div>
          <div className="flex justify-center gap-4 mt-6">
            <button className="btn btn-primary" onClick={handleSaveEdit}>
              Save
            </button>
            <button
              className="btn"
              onClick={() => document.getElementById("editModal").close()}
            >
              Cancel
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
