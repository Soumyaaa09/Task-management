import asyncHandler from 'express-async-handler';
import { getUserTasks, getTaskById as dbGetTaskById, createTask as dbCreateTask, updateTask as dbUpdateTask, deleteTask as dbDeleteTask } from '../models/Task.js';
import { getIO } from '../socket/socket.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const requireValidTaskId = (id, res) => {
  if (!id || id === 'undefined' || !UUID_REGEX.test(id)) {
    res.status(400);
    throw new Error('Invalid task ID');
  }
};

// @desc    Get all tasks for logged-in user
// @route   GET /api/tasks
// @access  Private
export const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sortBy = 'created_at', order = 'desc' } = req.query;

  const filters = { sortBy, order };
  if (status && status !== 'all') filters.status = status;
  if (priority && priority !== 'all') filters.priority = priority;
  if (search) filters.search = search;

  const tasks = await getUserTasks(req.user.id, filters);
  res.json(tasks);
});

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = asyncHandler(async (req, res) => {
  requireValidTaskId(req.params.id, res);

  const task = await dbGetTaskById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  // Ensure task belongs to logged-in user
  if (task.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to view this task');
  }

  res.json(task);
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, tags } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('Task title is required');
  }

  if (!req.user || !req.user.id) {
    res.status(401);
    throw new Error('User not authenticated');
  }

  const taskData = {
    title,
    description: description || '',
    status: status || 'todo',
    priority: priority || 'medium',
    due_date: dueDate || null,
    tags: tags || [],
    user_id: req.user.id,
  };

  try {
    const task = await dbCreateTask(taskData);
    
    // Emit real-time event
    getIO().to(req.user.id).emit('task:created', task);

    res.status(201).json(task);
  } catch (error) {
    if (error.message.includes('foreign key constraint')) {
      res.status(400);
      throw new Error('User not found. Please log in again.');
    }
    throw error;
  }
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = asyncHandler(async (req, res) => {
  requireValidTaskId(req.params.id, res);

  const task = await dbGetTaskById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (task.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to update this task');
  }

  const { title, description, status, priority, dueDate, tags } = req.body;

  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (status !== undefined) updateData.status = status;
  if (priority !== undefined) updateData.priority = priority;
  if (dueDate !== undefined) updateData.due_date = dueDate;
  if (tags !== undefined) updateData.tags = tags;

  const updatedTask = await dbUpdateTask(req.params.id, updateData);

  // Emit real-time event
  getIO().to(req.user.id).emit('task:updated', updatedTask);

  res.json(updatedTask);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = asyncHandler(async (req, res) => {
  requireValidTaskId(req.params.id, res);

  const task = await dbGetTaskById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (task.user_id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to delete this task');
  }

  await dbDeleteTask(req.params.id);

  // Emit real-time event
  getIO().to(req.user.id).emit('task:deleted', { id: req.params.id });

  res.json({ message: 'Task deleted successfully', id: req.params.id });
});
