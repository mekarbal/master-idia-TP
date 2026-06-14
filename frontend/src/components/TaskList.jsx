import React, { useState } from 'react';
import api from '../axiosConfig';
import TaskModal from './TaskModal';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'À faire' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'in_review', label: 'En revue' },
  { value: 'done', label: 'Terminé' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Faible' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Haute' },
  { value: 'critical', label: 'Critique' },
];

const STATUS_STYLES = {
  todo: 'badge-ghost',
  in_progress: 'badge-info',
  in_review: 'badge-warning',
  done: 'badge-success',
};

const PRIORITY_STYLES = {
  low: 'badge-ghost',
  medium: 'badge-info',
  high: 'badge-warning',
  critical: 'badge-error',
};

const getLabel = (options, value) =>
  options.find((o) => o.value === value)?.label ?? value;

const TaskList = ({ tasks, setTasks }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [openTaskId, setOpenTaskId] = useState(null);

  const deleteTask = async (id) => {
    if (!id) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const updateTask = async (id, updates) => {
    setUpdatingId(id);
    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, ...updates } : t))
    );
    try {
      const res = await api.put(`/tasks/${id}`, updates);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
    } catch (err) {
      setTasks(previous);
      alert(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId((curr) => (curr === id ? null : id));
  };

  if (tasks.length === 0) {
    return (
      <div className="task-list mt-10">
        <p className="text-center text-base-content/70">
          Aucune tâche pour le moment.
        </p>
      </div>
    );
  }

  return (
    <div className="task-list mt-10 space-y-4">
      {tasks.map((task) => {
        const isExpanded = expandedId === task._id;
        const isUpdating = updatingId === task._id;
        const isDone = task.status === 'done';

        return (
          <div
            key={task._id}
            className={`card bg-base-100 shadow-lg hover:shadow-xl transition-shadow p-4 ${
              isUpdating ? 'opacity-60' : ''
            }`}
          >
            <div className="flex flex-row justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    className={`text-lg font-medium text-base-content ${
                      isDone ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                  <span className={`badge ${STATUS_STYLES[task.status] || 'badge-ghost'}`}>
                    {getLabel(STATUS_OPTIONS, task.status)}
                  </span>
                  <span className={`badge ${PRIORITY_STYLES[task.priority] || 'badge-ghost'}`}>
                    {getLabel(PRIORITY_OPTIONS, task.priority)}
                  </span>
                  {task.storyPoints > 0 && (
                    <span className="badge badge-outline">
                      {task.storyPoints} pts
                    </span>
                  )}
                </div>
                <p className="text-sm text-base-content/60 mt-1">
                  Ajoutée le {new Date(task.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={task.status}
                  onChange={(e) =>
                    updateTask(task._id, { status: e.target.value })
                  }
                  disabled={isUpdating}
                  className="select select-sm select-bordered"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setOpenTaskId(task._id)}
                  className="btn btn-info btn-sm"
                >
                  Consulter
                </button>
                <button
                  onClick={() => toggleExpand(task._id)}
                  className="btn btn-ghost btn-sm"
                  aria-label={isExpanded ? 'Réduire' : 'Développer'}
                >
                  Modifier {isExpanded ? '▲' : '▼'}
                </button>
                <button
                  onClick={() => deleteTask(task._id)}
                  className="btn btn-error btn-sm"
                >
                  Supprimer
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 pt-4 border-t border-base-300 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-base-content/70">
                    Description
                  </label>
                  <textarea
                    defaultValue={task.description || ''}
                    onBlur={(e) => {
                      if (e.target.value !== (task.description || '')) {
                        updateTask(task._id, { description: e.target.value });
                      }
                    }}
                    placeholder="Aucune description"
                    rows={3}
                    disabled={isUpdating}
                    className="textarea textarea-bordered w-full mt-1"
                  />
                </div>

                <label className="flex flex-col text-sm">
                  <span className="font-medium text-base-content/70">
                    Priorité
                  </span>
                  <select
                    value={task.priority}
                    onChange={(e) =>
                      updateTask(task._id, { priority: e.target.value })
                    }
                    disabled={isUpdating}
                    className="select select-bordered select-sm mt-1"
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col text-sm">
                  <span className="font-medium text-base-content/70">
                    Story Points
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={task.storyPoints || 0}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== (task.storyPoints || 0)) {
                        updateTask(task._id, { storyPoints: val });
                      }
                    }}
                    disabled={isUpdating}
                    className="input input-bordered input-sm mt-1"
                  />
                </label>
              </div>
            )}
          </div>
        );
      })}

      {openTaskId && (
        <TaskModal
          taskId={openTaskId}
          onClose={() => setOpenTaskId(null)}
          onUpdated={(updated) =>
            setTasks((prev) =>
              prev.map((t) => (t._id === updated._id ? updated : t))
            )
          }
          onDeleted={(deletedId) =>
            setTasks((prev) => prev.filter((t) => t._id !== deletedId))
          }
        />
      )}
    </div>
  );
};

export default TaskList;