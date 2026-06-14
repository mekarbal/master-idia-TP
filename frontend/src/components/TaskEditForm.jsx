import React, { useState } from 'react';
import api from '../axiosConfig';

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

const TaskEditForm = ({ task, onSaved, onCancel }) => {
  const [form, setForm] = useState({
    title: task.title || '',
    description: task.description || '',
    status: task.status || 'todo',
    priority: task.priority || 'medium',
    storyPoints: task.storyPoints || 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'storyPoints' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Le titre est obligatoire');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await api.put(`/tasks/${task._id}`, form);
      onSaved?.(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="alert alert-error text-sm">{error}</div>
      )}

      <label className="flex flex-col">
        <span className="text-sm font-medium text-base-content/70 mb-1">
          Titre *
        </span>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          required
          className="input input-bordered"
        />
      </label>

      <label className="flex flex-col">
        <span className="text-sm font-medium text-base-content/70 mb-1">
          Description
        </span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={5}
          placeholder="Décrivez la tâche en détail..."
          className="textarea textarea-bordered"
        />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="flex flex-col">
          <span className="text-sm font-medium text-base-content/70 mb-1">
            Statut
          </span>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="select select-bordered"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col">
          <span className="text-sm font-medium text-base-content/70 mb-1">
            Priorité
          </span>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="select select-bordered"
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col">
          <span className="text-sm font-medium text-base-content/70 mb-1">
            Story Points
          </span>
          <input
            type="number"
            name="storyPoints"
            value={form.storyPoints}
            onChange={handleChange}
            min={0}
            max={100}
            className="input input-bordered"
          />
        </label>
      </div>

      <div className="flex gap-2 justify-end pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost"
            disabled={saving}
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
        >
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default TaskEditForm;