import { useState } from "react";
import { toast } from "react-toastify";

function TaskForm({
  onAddTask,
}) {
  const [title, setTitle] =
    useState("");

  const [description,
    setDescription] =
    useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.warn("Task title is required");
      return;
    }

    onAddTask({
      title,
      description,
      status: "pending",
    });

    setTitle("");
    setDescription("");
  };

  return (
    <form
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(e) =>
          setTitle(
            e.target.value
          )
        }
      />

      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(e) =>
          setDescription(
            e.target.value
          )
        }
      />

      <button type="submit">
        Add Task
      </button>
    </form>
  );
}

export default TaskForm;