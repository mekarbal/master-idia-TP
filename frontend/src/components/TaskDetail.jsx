import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../axiosConfig';
import TaskEditForm from '../components/TaskEditForm';

const STATUS_LABELS = {
  todo: 'À faire',
  in_progress: 'En cours',
  in_review: 'En revue',
  done: 'Terminé',
};

const PRIORITY_LABELS = {
  low: 'Faible',
  medium: 'Moyenne',
  high: 'Haute',
  critical: 'Critique',
};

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

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchTask = async () => {
      try {
        const res = await api.get(`/tasks/${id}`);
        if (!cancelled) setTask(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Erreur lors du chargement');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchTask();
    return () => { cancelled = true; };
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-base-content/70">Chargement...</p>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="container mx-auto p-6">
        <div className="alert alert-error">{error || 'Tâche introuvable'}</div>
        <Link to="/" className="btn btn-ghost mt-4">← Retour</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <Link to="/" className="btn btn-ghost btn-sm mb-4">← Retour</Link>

      {editing ? (
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Modifier la tâche</h2>
          <TaskEditForm
            task={task}
            onSaved={(updated) => {
              setTask(updated);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="card bg-base-100 shadow-lg p-6">
          <div className="flex justify-between items-start gap-4 mb-4">
            <h1 className="text-3xl font-bold text-base-content break-words">
              {task.title}
            </h1>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setEditing(true)}
                className="btn btn-primary btn-sm"
              >
                Modifier
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-error btn-sm"
              >
                Supprimer
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <span className={`badge ${STATUS_STYLES[task.status]}`}>
              {STATUS_LABELS[task.status]}
            </span>
            <span className={`badge ${PRIORITY_STYLES[task.priority]}`}>
              Priorité : {PRIORITY_LABELS[task.priority]}
            </span>
            <span className="badge badge-outline">
              {task.storyPoints || 0} story points
            </span>
          </div>

          <div className="mb-6">
            <h2 className="text-sm font-semibold text-base-content/70 uppercase tracking-wide mb-2">
              Description
            </h2>
            {task.description ? (
              <p className="text-base-content whitespace-pre-wrap">
                {task.description}
              </p>
            ) : (
              <p className="text-base-content/50 italic">Aucune description</p>
            )}
          </div>

          <div className="border-t border-base-300 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-base-content/60">Créée le : </span>
              <span className="text-base-content">
                {new Date(task.createdAt).toLocaleString()}
              </span>
            </div>
            {task.updatedAt && (
              <div>
                <span className="text-base-content/60">Modifiée le : </span>
                <span className="text-base-content">
                  {new Date(task.updatedAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetail;