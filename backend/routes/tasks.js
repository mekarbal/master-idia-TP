const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// Récupérer les tâches de l'utilisateur connecté
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, sortBy } = req.query;
    const filter = { user: req.user.id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    let query = Task.find(filter);
    if (sortBy === 'priority') {
      // Custom sort by priority would need aggregation; default to createdAt
      query = query.sort({ createdAt: -1 });
    } else if (sortBy === 'storyPoints') {
      query = query.sort({ storyPoints: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const tasks = await query.exec();
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Ajouter une tâche
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, status, priority, storyPoints } = req.body;
    const task = new Task({
      title,
      description,
      status,
      priority,
      storyPoints,
      user: req.user.id,
    });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Mettre à jour une tâche
router.put('/:id', auth, async (req, res) => {
  try {
    const allowedFields = ['title', 'description', 'status', 'priority', 'storyPoints'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Tâche non trouvée ou non autorisée' });
    }

    Object.assign(task, updates);
    await task.save(); // triggers pre-save hooks
    res.json(task);
  } catch (err) {
    console.error(err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Supprimer une tâche
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Tâche non trouvée ou non autorisée' });
    }
    await Task.deleteOne({ _id: req.params.id });
    res.json({ message: 'Tâche supprimée' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression' });
  }
});

// Récupérer une tâche par son ID
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Tâche non trouvée ou non autorisée' });
    }
    res.json(task);
  } catch (err) {
    console.error(err);
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'ID invalide' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;