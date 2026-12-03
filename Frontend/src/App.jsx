
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
  });

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
  });

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    department: "",
    role: "User",
    status: "Active",
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
  });

  const [editingUserId, setEditingUserId] = useState(null);

  const [message, setMessage] = useState("");
  const [addMessage, setAddMessage] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [taskMessage, setTaskMessage] = useState("");

  const [loggedInUser, setLoggedInUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [tasksError, setTasksError] = useState("");

  // FETCH USERS (ADMIN)
  const fetchUsers = async () => {
    setLoading(true);
    setUsersError("");

    try {
      const response = await fetch("http://localhost:5000/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch users");
      }

      setUsers(data.users || []);
    } catch (error) {
      setUsersError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH TASKS
  const fetchTasks = async () => {
    setTasksError("");

    try {
      const response = await fetch("http://localhost:5000/api/tasks", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch tasks");
      }

      setTasks(data.tasks || []);
    } catch (error) {
      setTasksError(error.message);
    }
  };

  // LOAD DASHBOARD DATA
  useEffect(() => {
    if (loggedInUser?.role === "Admin") {
      fetchUsers();
      fetchTasks();
    } else if (loggedInUser) {
      fetchTasks();
    }
  }, [loggedInUser]);

  // LOGIN / REGISTER INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // LOGIN AND REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Please wait...");

    const url = isLogin
      ? "http://localhost:5000/api/users/login"
      : "http://localhost:5000/api/users/register";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setLoggedInUser(data.user);
      }

      setMessage(data.message);

      setForm({
        name: "",
        email: "",
        password: "",
        department: "",
      });
    } catch (error) {
      setMessage("Unable to connect to the server");
    }
  };

  // ADD NEW USER
  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddMessage("Adding user...");

    try {
      const response = await fetch(
        "http://localhost:5000/api/users/admin/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(newUser),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAddMessage(data.message || "Unable to add user");
        return;
      }

      setAddMessage("User added successfully!");

      setNewUser({
        name: "",
        email: "",
        password: "",
        department: "",
      });

      await fetchUsers();
    } catch (error) {
      setAddMessage("Unable to connect to the server");
    }
  };

  // OPEN EDIT USER FORM
  const handleEditClick = (user) => {
    setEditingUserId(user._id);

    setEditForm({
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
      status: user.status,
    });

    setEditMessage("");
  };

  // UPDATE USER
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setEditMessage("Updating user...");

    try {
      const response = await fetch(
        `http://localhost:5000/api/users/${editingUserId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setEditMessage(data.message || "Unable to update user");
        return;
      }

      setEditMessage("User updated successfully!");
      setEditingUserId(null);

      await fetchUsers();
    } catch (error) {
      setEditMessage("Unable to connect to the server");
    }
  };

  // DELETE USER
  const handleDeleteUser = async (userId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to delete user");
        return;
      }

      if (editingUserId === userId) {
        setEditingUserId(null);
      }

      alert("User deleted successfully!");

      await fetchUsers();
      await fetchTasks();
    } catch (error) {
      alert("Unable to connect to the server");
    }
  };

  // CREATE TASK
  const handleCreateTask = async (e) => {
    e.preventDefault();
    setTaskMessage("Creating task...");

    try {
      const response = await fetch("http://localhost:5000/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(taskForm),
      });

      const data = await response.json();

      if (!response.ok) {
        setTaskMessage(data.message || "Unable to create task");
        return;
      }

      setTaskMessage("Task created successfully!");

      setTaskForm({
        title: "",
        description: "",
        assignedTo: "",
        dueDate: "",
      });

      await fetchTasks();
    } catch (error) {
      setTaskMessage("Unable to connect to the server");
    }
  };

  // UPDATE TASK STATUS
  const handleUpdateTaskStatus = async (taskId, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${taskId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setTaskMessage(data.message || "Unable to update task status");
        return;
      }

      setTaskMessage("Task status updated successfully!");
      await fetchTasks();
    } catch (error) {
      setTaskMessage("Unable to connect to the server");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setLoggedInUser(null);
    setUsers([]);
    setTasks([]);
    setMessage("");
    setAddMessage("");
    setEditMessage("");
    setTaskMessage("");
    setEditingUserId(null);
    setIsLogin(true);
  };

  // DASHBOARD
  if (loggedInUser) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-card">

          <h1>Welcome, {loggedInUser.name}!</h1>
          <p className="subtitle">User Management Dashboard</p>

          {/* MY PROFILE */}
          <div className="user-details">
            <h2>My Profile</h2>
            <p><strong>Name:</strong> {loggedInUser.name}</p>
            <p><strong>Email:</strong> {loggedInUser.email}</p>
            <p><strong>Department:</strong> {loggedInUser.department}</p>
            <p><strong>Role:</strong> {loggedInUser.role}</p>
            <p><strong>Status:</strong> {loggedInUser.status}</p>
          </div>

          {/* ADMIN DASHBOARD */}
          {loggedInUser.role === "Admin" && (
            <div style={{ marginTop: "30px" }}>

              <h2>Admin Dashboard</h2>

              {/* ADD USER */}
              <div style={{ marginTop: "20px" }}>
                <h3>Add New User</h3>

                <form onSubmit={handleAddUser}>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newUser.name}
                    onChange={(e) =>
                      setNewUser({ ...newUser, name: e.target.value })
                    }
                    required
                  />

                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser({ ...newUser, email: e.target.value })
                    }
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password (minimum 8 characters)"
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    minLength={8}
                    required
                  />

                  <input
                    type="text"
                    placeholder="Department"
                    value={newUser.department}
                    onChange={(e) =>
                      setNewUser({ ...newUser, department: e.target.value })
                    }
                    required
                  />

                  <button type="submit" className="submit-btn">
                    Add User
                  </button>
                </form>

                {addMessage && <p className="message">{addMessage}</p>}
              </div>

              {/* EDIT USER FORM */}
              {editingUserId && (
                <div style={{ marginTop: "30px" }}>
                  <h3>Edit User</h3>

                  <form onSubmit={handleUpdateUser}>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, name: e.target.value })
                      }
                      required
                    />

                    <input
                      type="email"
                      placeholder="Email Address"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      required
                    />

                    <input
                      type="text"
                      placeholder="Department"
                      value={editForm.department}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          department: e.target.value,
                        })
                      }
                      required
                    />

                    <select
                      value={editForm.role}
                      onChange={(e) =>
                        setEditForm({ ...editForm, role: e.target.value })
                      }
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>

                    <select
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm({ ...editForm, status: e.target.value })
                      }
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>

                    <button type="submit" className="submit-btn">
                      Update User
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingUserId(null)}
                    >
                      Cancel
                    </button>
                  </form>

                  {editMessage && (
                    <p className="message">{editMessage}</p>
                  )}
                </div>
              )}

              {/* REGISTERED USERS */}
              <div style={{ marginTop: "30px" }}>
                <h3>Registered Users ({users.length})</h3>

                {loading && <p>Loading users...</p>}

                {usersError && (
                  <p style={{ color: "red" }}>{usersError}</p>
                )}

                {!loading && !usersError && (
                  <div style={{ overflowX: "auto", marginTop: "15px" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        textAlign: "left",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#e9edff" }}>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Name</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Email</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Department</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Role</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id}>
                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {user.name}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {user.email}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {user.department}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {user.role}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {user.status}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              <button
                                type="button"
                                onClick={() => handleEditClick(user)}
                                style={{ marginRight: "5px" }}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteUser(user._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {users.length === 0 && (
                      <p>No registered users found.</p>
                    )}
                  </div>
                )}
              </div>

              {/* CREATE TASK */}
              <div style={{ marginTop: "35px" }}>
                <h2>Task Management</h2>
                <h3>Create New Task</h3>

                <form onSubmit={handleCreateTask}>
                  <input
                    type="text"
                    placeholder="Task Title"
                    value={taskForm.title}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, title: e.target.value })
                    }
                    required
                  />

                  <textarea
                    placeholder="Task Description"
                    value={taskForm.description}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        description: e.target.value,
                      })
                    }
                  />

                  <select
                    value={taskForm.assignedTo}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        assignedTo: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select User</option>

                    {users
                      .filter(
                        (user) =>
                          user.role === "User" && user.status === "Active"
                      )
                      .map((user) => (
                        <option key={user._id} value={user._id}>
                          {user.name} - {user.email}
                        </option>
                      ))}
                  </select>

                  <label>Due Date</label>

                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) =>
                      setTaskForm({
                        ...taskForm,
                        dueDate: e.target.value,
                      })
                    }
                  />

                  <button type="submit" className="submit-btn">
                    Create Task
                  </button>
                </form>

                {taskMessage && (
                  <p className="message">{taskMessage}</p>
                )}
              </div>

              {/* ADMIN TASK LIST */}
              <div style={{ marginTop: "30px" }}>
                <h3>Assigned Tasks ({tasks.length})</h3>

                {tasksError && (
                  <p style={{ color: "red" }}>{tasksError}</p>
                )}

                {!tasksError && tasks.length === 0 && (
                  <p>No tasks created yet.</p>
                )}

                {tasks.length > 0 && (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        textAlign: "left",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#e9edff" }}>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Title</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Assigned To</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
                          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Due Date</th>
                        </tr>
                      </thead>

                      <tbody>
                        {tasks.map((task) => (
                          <tr key={task._id}>
                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              <strong>{task.title}</strong>
                              <br />
                              {task.description}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {task.assignedTo?.name || "User not available"}
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              <select
                                value={task.status}
                                onChange={(e) =>
                                  handleUpdateTaskStatus(
                                    task._id,
                                    e.target.value
                                  )
                                }
                              >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </td>

                            <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                              {task.dueDate
                                ? new Date(task.dueDate).toLocaleDateString()
                                : "Not set"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* USER DASHBOARD */}
          {loggedInUser.role === "User" && (
            <div style={{ marginTop: "30px" }}>
              <h2>My Task Dashboard</h2>
              <p>Here are the tasks assigned to you.</p>

              {/* TASK SUMMARY */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: "12px",
                  margin: "20px 0",
                }}
              >
                <div style={{ padding: "15px", background: "#e9edff", borderRadius: "8px" }}>
                  <h3>{tasks.length}</h3>
                  <p>Total Tasks</p>
                </div>

                <div style={{ padding: "15px", background: "#fff4d6", borderRadius: "8px" }}>
                  <h3>{tasks.filter((task) => task.status === "Pending").length}</h3>
                  <p>Pending</p>
                </div>

                <div style={{ padding: "15px", background: "#e4f7e9", borderRadius: "8px" }}>
                  <h3>{tasks.filter((task) => task.status === "Completed").length}</h3>
                  <p>Completed</p>
                </div>
              </div>

              {/* USER'S ASSIGNED TASKS */}
              <h3>My Assigned Tasks ({tasks.length})</h3>

              {tasksError && (
                <p style={{ color: "red" }}>{tasksError}</p>
              )}

              {!tasksError && tasks.length === 0 && (
                <p>No tasks have been assigned to you yet.</p>
              )}

              {tasks.length > 0 && (
                <div style={{ overflowX: "auto", marginTop: "15px" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left",
                    }}
                  >
                    <thead>
                      <tr style={{ background: "#e9edff" }}>
                        <th style={{ padding: "10px", border: "1px solid #ddd" }}>Task</th>
                        <th style={{ padding: "10px", border: "1px solid #ddd" }}>Description</th>
                        <th style={{ padding: "10px", border: "1px solid #ddd" }}>Status</th>
                        <th style={{ padding: "10px", border: "1px solid #ddd" }}>Due Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tasks.map((task) => (
                        <tr key={task._id}>
                          <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                            {task.title}
                          </td>

                          <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                            {task.description || "No description"}
                          </td>

                          <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleUpdateTaskStatus(task._id, e.target.value)
                              }
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>

                          <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                            {task.dueDate
                              ? new Date(task.dueDate).toLocaleDateString()
                              : "Not set"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {taskMessage && (
                <p className="message">{taskMessage}</p>
              )}
            </div>
          )}

          <button
            className="submit-btn"
            onClick={handleLogout}
            style={{ marginTop: "25px" }}
          >
            Logout
          </button>

        </div>
      </div>
    );
  }

  // LOGIN AND REGISTRATION PAGE
  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>User Management System</h1>

        <p className="subtitle">
          {isLogin
            ? "Welcome back! Login to continue."
            : "Create your account"}
        </p>

        <div className="auth-tabs">
          <button
            className={isLogin ? "active-tab" : ""}
            onClick={() => {
              setIsLogin(true);
              setMessage("");
            }}
          >
            Login
          </button>

          <button
            className={!isLogin ? "active-tab" : ""}
            onClick={() => {
              setIsLogin(false);
              setMessage("");
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {!isLogin && (
            <input
              type="text"
              name="department"
              placeholder="Department"
              value={form.department}
              onChange={handleChange}
              required
            />
          )}

          <button type="submit" className="submit-btn">
            {isLogin ? "Login" : "Create Account"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

      </div>
    </div>
  );
}

export default App;
