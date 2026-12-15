const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

// get all tasks (newest first)
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'could not fetch tasks' });
  }
});

// add a new task
router.post('/', async (req, res) => {
  const { title, priority, category, dueDate } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'title is required' });
  }

  try {
    const task = await Task.create({
      title,
      priority,
      category,
      dueDate: dueDate || undefined,
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// mark a task as done / not done
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'task not found' });
    }
    task.completed = !task.completed;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: 'invalid task id' });
  }
});

// delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'task not found' });
    }
    res.json({ message: 'task deleted' });
  } catch (err) {
    res.status(400).json({ message: 'invalid task id' });
  }
});

module.exports = router;
