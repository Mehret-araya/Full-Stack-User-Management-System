import { useState, useEffect } from "react";
import api from "../services/api";

function UserForm({
  selectedUser,
  setSelectedUser,
  refreshUsers,
}) {
  const [user, setUser] = useState({
    name: "",
    email: "",
    age: "",
  });

  useEffect(() => {
    if (selectedUser) {
      setUser({
        name: selectedUser.name,
        email: selectedUser.email,
        age: selectedUser.age,
      });
    }
  }, [selectedUser]);

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedUser) {
        await api.put(`/${selectedUser._id}`, user);
        alert("User updated successfully!");
      } else {
        await api.post("/", user);
        alert("User added successfully!");
      }

      setUser({
        name: "",
        email: "",
        age: "",
      });

      setSelectedUser(null);
      refreshUsers();

    } catch (error) {
      console.log(error);
      alert("Operation failed!");
    }
  };

  return (
    <div className="card shadow-lg border-0 mb-4">
      <div className="card-header bg-primary text-white">
        <h3 className="mb-0 text-center">
          {selectedUser ? "Update User" : "Add New User"}
        </h3>
      </div>

      <div className="card-body">

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label fw-bold">
              Name
            </label>

            <input
              className="form-control"
              type="text"
              name="name"
              placeholder="Enter Name"
              value={user.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">
              Email
            </label>

            <input
              className="form-control"
              type="email"
              name="email"
              placeholder="Enter Email"
              value={user.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-bold">
              Age
            </label>

            <input
              className="form-control"
              type="number"
              name="age"
              placeholder="Enter Age"
              value={user.age}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
          >
            {selectedUser ? "Update User" : "Add User"}
          </button>

          {selectedUser && (
            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => {
                setSelectedUser(null);

                setUser({
                  name: "",
                  email: "",
                  age: "",
                });
              }}
            >
              Cancel
            </button>
          )}

        </form>

      </div>
    </div>
  );
}

export default UserForm;