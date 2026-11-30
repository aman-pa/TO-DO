const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { connectToDatabase } = require('../db');

const router = express.Router();

const ensureDbConnected = async (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  try {
    await connectToDatabase();
    return next();
  } catch (err) {
    return res.status(503).json({
      message: 'Database is currently unavailable. Please try again in a moment.',
    });
  }
};

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }
  return next();
};

const parseDueDate = (value) => {
  if (value === undefined) return { provided: false, value: undefined };
  if (value === null || value === '') return { provided: true, value: null };
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { provided: true, invalid: true };
  }
  return { provided: true, value: parsed };
};

router.use(ensureDbConnected);

// @route   GET /api/tasks
// @desc    Get all tasks (supports optional status, priority, category, search query params)
router.get('/', async (req, res) => {
  try {
    const query = {};
    const { status, priority, category, search } = req.query;

    if (status === 'completed') query.completed = true;
    if (status === 'active') query.completed = false;
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      query.priority = priority;
    }
    if (category && category !== 'all') {
      query.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task with full details
router.post('/', async (req, res) => {
  const { title, description, priority, category, dueDate, completed } = req.body || {};

  const parsedDueDate = parseDueDate(dueDate);
  if (parsedDueDate.invalid) {
    return res.status(400).json({ message: 'Invalid due date' });
  }

  const isCompleted = Boolean(completed);

  try {
    const newTask = new Task({
      title,
      description: typeof description === 'string' ? description : '',
      priority: priority || 'medium',
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
      dueDate: parsedDueDate.provided ? parsedDueDate.value : null,
      completed: isCompleted,
      completedAt: isCompleted ? new Date() : null,
    });
    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   DELETE /api/tasks/completed/clear
// @desc    Delete all completed tasks
router.delete('/completed/clear', async (req, res) => {
  try {
    const result = await Task.deleteMany({ completed: true });
    res.json({
      message: 'Completed tasks cleared',
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task details or completion status
router.put('/:id', validateObjectId, async (req, res) => {
  const updates = {};
  if (typeof req.body?.title === 'string') updates.title = req.body.title;
  if (typeof req.body?.description === 'string') updates.description = req.body.description;
  if (typeof req.body?.priority === 'string') updates.priority = req.body.priority;
  if (typeof req.body?.category === 'string') {
    updates.category = req.body.category.trim() || 'General';
  }

  const parsedDueDate = parseDueDate(req.body?.dueDate);
  if (parsedDueDate.invalid) {
    return res.status(400).json({ message: 'Invalid due date' });
  }
  if (parsedDueDate.provided) {
    updates.dueDate = parsedDueDate.value;
  }

  if (typeof req.body?.completed === 'boolean') {
    updates.completed = req.body.completed;
    updates.completedAt = req.body.completed ? new Date() : null;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No valid fields provided for update' });
  }

  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!updatedTask) return res.status(404).json({ message: 'Task not found' });
    res.json(updatedTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
router.delete('/:id', validateObjectId, async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
