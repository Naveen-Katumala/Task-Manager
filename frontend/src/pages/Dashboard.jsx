import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Navbar from "../Components/Navbar";
import TaskForm from "../Components/TaskForm";
import TaskCard from "../Components/TaskCard";
import Loader from "../Components/Loader";
import { toast } from "react-toastify";
import "../styles/dashboard.css";

import {
  getTasks,
  createTask,
  deleteTask,
  updateTask,
} from "../services/taskService";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (task) => {
    try {
      await createTask(task);
      toast.success("Task created successfully!");
      fetchTasks();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }
    try {
      await deleteTask(id);
      toast.success("Task deleted successfully!");
      fetchTasks();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete task");
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      const updatedStatus =
        task.status === "completed"
          ? "pending"
          : "completed";

      await updateTask(task._id, {
        ...task,
        status: updatedStatus,
      });
      toast.success(`Task marked as ${updatedStatus}`);
      fetchTasks();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    }
  };

  const handleEdit = (task) => {
    setEditingTask({ ...task });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTask.title.trim()) {
      toast.warn("Task title is required");
      return;
    }
    try {
      await updateTask(editingTask._id, {
        ...editingTask,
        title: editingTask.title.trim(),
        description: editingTask.description.trim(),
      });
      toast.success("Task updated successfully!");
      setEditingTask(null);
      fetchTasks();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update task");
    }
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        (task.title || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (task.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        task.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-content">
        <header className="dashboard-header-section">
          <h1>My Workspace</h1>
          <p className="welcome-subtext">Manage and track your tasks efficiently</p>
        </header>

        {/* Stats Panel */}
        <section className="stats-container">
          <div className="stat-card total">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card completed">
            <div className="stat-number">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </section>

        {/* Controls: Search and Filter */}
        <section className="dashboard-controls">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-wrapper">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </section>

        {/* Task Form Widget */}
        <section className="form-section">
          <TaskForm onAddTask={handleAddTask} />
        </section>

        {/* Task List */}
        <section className="task-section">
          {loading ? (
            <Loader />
          ) : filteredTasks.length > 0 ? (
            <div className="task-list-grid">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                  onToggleStatus={handleToggleStatus}
                />
              ))}
            </div>
          ) : (
            <div className="no-tasks-card">
              <p>No tasks found. Try creating a new task or modifying filters.</p>
            </div>
          )}
        </section>
      </main>

      {/* Edit Modal */}
      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Task</h2>
              <button className="close-modal" onClick={() => setEditingTask(null)}>&times;</button>
            </div>
            <form onSubmit={handleSaveEdit} className="modal-form">
              <div className="form-group">
                <label htmlFor="modal-title">Title</label>
                <input
                  id="modal-title"
                  type="text"
                  value={editingTask.title}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, title: e.target.value })
                  }
                  placeholder="Task title"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-desc">Description</label>
                <textarea
                  id="modal-desc"
                  value={editingTask.description}
                  onChange={(e) =>
                    setEditingTask({
                      ...editingTask,
                      description: e.target.value,
                    })
                  }
                  placeholder="Task description"
                  rows="4"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setEditingTask(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;