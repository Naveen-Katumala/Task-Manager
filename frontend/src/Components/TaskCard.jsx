import { FiEdit, FiTrash2, FiCheckCircle, FiClock } from "react-icons/fi";

function TaskCard({
  task,
  onDelete,
  onEdit,
  onToggleStatus,
}) {
  const isCompleted = task.status === "completed";

  return (
    <div className={`task-card ${task.status}`}>
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <span className={`status-badge ${task.status}`}>
          {isCompleted ? <FiCheckCircle size={12} style={{ marginRight: '4px' }} /> : <FiClock size={12} style={{ marginRight: '4px' }} />}
          {task.status}
        </span>
      </div>

      <p>{task.description || "No description provided."}</p>

      <div className="task-actions">
        <button
          className="toggle-btn"
          onClick={() => onToggleStatus(task)}
          title={isCompleted ? "Mark as Pending" : "Mark as Completed"}
        >
          {isCompleted ? "Mark Pending" : "Complete"}
        </button>

        <button
          className="edit-btn"
          onClick={() => onEdit(task)}
          title="Edit Task"
        >
          <FiEdit size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          <span>Edit</span>
        </button>

        <button
          className="delete-btn"
          onClick={() => onDelete(task._id)}
          title="Delete Task"
        >
          <FiTrash2 size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
}

export default TaskCard;