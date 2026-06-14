import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../axiosConfig";

const initialState = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  storyPoints: 0,
};

const TaskForm = ({ setTasks }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "storyPoints" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Le titre est obligatoire");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post("/tasks", form);
      setTasks((prev) => [res.data, ...prev]);
      navigate("/"); // back to list
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'ajout");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/" className="btn btn-ghost btn-sm mb-4">
        ← Retour à la liste
      </Link>

      <div className="card bg-base-100 shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">Nouvelle tâche</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="alert alert-error text-sm">{error}</div>}

          <label className="flex flex-col">
            <span className="text-sm font-medium text-base-content/70 mb-1">
              Titre *
            </span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Que faut-il faire ?"
              required
              autoFocus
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
              placeholder="Détails de la tâche..."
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
                <option value="todo">À faire</option>
                <option value="in_progress">En cours</option>
                <option value="in_review">En revue</option>
                <option value="done">Terminé</option>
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
                <option value="low">Faible</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
                <option value="critical">Critique</option>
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

          <div className="flex gap-2 justify-end pt-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="btn btn-ghost"
              disabled={submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Création..." : "Créer la tâche"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;