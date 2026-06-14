import React, { useEffect, useState } from 'react';
import api from '../axiosConfig';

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

const TaskModal = ({ taskId, onClose, onUpdated, onDeleted }) => {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch full task data when modal opens
  useEffect(() => {
    if (!taskId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api.get(`/tasks/${taskId}`)
      .then((res) => {
        if (!cancelled) setTask(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Erreur lors du chargement');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [taskId]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleDelete = async () => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      onDeleted?.(taskId);
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };



  // Click outside the card closes the modal
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div className="bg-base-100 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {loading && (
          <div className="p-8 text-center text-base-content/70">
            Chargement...
          </div>
        )}

        {error && (
          <div className="p-6">
            <div className="alert alert-error">{error}</div>
            <div className="flex justify-end mt-4">
              <button onClick={onClose} className="btn btn-ghost">
                Fermer
              </button>
            </div>
          </div>
        )}

        {task && !loading && !error && (
          <div className="p-6">
            
              <>
                <div className="flex justify-between items-start gap-4 mb-4">
                  <h2 className="text-2xl font-bold text-base-content break-words">
                    {task.title}
                  </h2>
                  <button
                    onClick={onClose}
                    className="btn btn-ghost btn-sm btn-circle shrink-0"
                    aria-label="Fermer"
                  >
                    ✕
                  </button>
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
                  <h3 className="text-sm font-semibold text-base-content/70 uppercase tracking-wide mb-2">
                    Description
                  </h3>
                  {task.description ? (
                    <p className="text-base-content whitespace-pre-wrap">
                      {task.description}
                    </p>
                  ) : (
                    <p className="text-base-content/50 italic">
                      Aucune description
                    </p>
                  )}
                </div>

                <div className="border-t border-base-300 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm mb-6">
                  <div>
                    <span className="text-base-content/60">Crée le : </span>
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

                <div className="flex gap-2 justify-end">
                  <button
                    onClick={handleDelete}
                    className="btn btn-error btn-sm"
                  >
                    Supprimer
                  </button>
                  <button
                    onClick={onClose}
                    className="btn btn-primary btn-sm"
                  >
                    Fermer
                  </button>
                </div>
              </>

          </div>
        )}
      </div>
    </div>
  );
};

export default TaskModal;