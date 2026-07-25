import { useEffect, useState } from "react";
import api from "../services/api";

function UserList({ setSelectedUser, refresh, refreshUsers }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, [refresh]);

  const fetchUsers = async () => {
    try {
      const response = await api.get("/");
      setUsers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteUser = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/${id}`);

      alert("User deleted successfully!");

      refreshUsers();

    } catch (error) {
      console.log(error);
      alert("Failed to delete user.");
    }
  };

  return (
    <div className="card shadow-lg border-0">

      <div className="card-header bg-dark text-white">
        <h3 className="mb-0 text-center">
          Users List
        </h3>
      </div>

      <div className="card-body">

        <div className="table-responsive">

          <table className="table table-hover table-bordered">

            <thead className="table-dark">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th className="text-center">
                  Actions
                </th>
              </tr>
            </thead>


            <tbody>

              {users.length > 0 ? (

                users.map((user) => (

                  <tr key={user._id}>

                    <td>{user.name}</td>

                    <td>{user.email}</td>

                    <td>
                      <span className="badge bg-info text-dark">
                        {user.age} years
                      </span>
                    </td>

                    <td className="text-center">

                      <button
                        className="btn btn-warning btn-sm me-2"
                        onClick={() => setSelectedUser(user)}
                      >
                        ✏️ Edit
                      </button>


                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteUser(user._id)}
                      >
                        🗑 Delete
                      </button>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="4" className="text-center">
                    No users found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default UserList;