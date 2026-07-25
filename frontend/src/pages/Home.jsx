import { useState } from "react";
import UserList from "../components/UserList";
import UserForm from "../components/UserForm";

function Home() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [refresh, setRefresh] = useState(false);

  const refreshUsers = () => {
    setRefresh(!refresh);
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">
        User Management System
      </h1>

      <UserForm
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        refreshUsers={refreshUsers}
      />

      <hr />

      <UserList
        setSelectedUser={setSelectedUser}
        refresh={refresh}
        refreshUsers={refreshUsers}
      />
    </div>
  );
}

export default Home;