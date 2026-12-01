import { Router } from 'express'
import mongoose from 'mongoose'
import asyncHandler from '../middleware/asyncHandler.js'
import Task from '../models/Task.js'
import User from '../models/User.js'

const router = Router()
const writableFields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo']

function getPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object')
    error.status = 400
    throw error
  }

  return Object.fromEntries(
    writableFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  )
}

function validateId(id, label = 'task') {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error(`Invalid ${label} id`)
    error.status = 400
    throw error
  }
}

async function validateAssignee(assignedTo) {
  if (assignedTo == null) {
    return
  }

  validateId(assignedTo, 'user')
  if (!await User.exists({ _id: assignedTo })) {
    const error = new Error('Assigned user not found')
    error.status = 400
    throw error
  }
}

router.get('/', asyncHandler(async (req, res) => {
  const tasks = await Task.find().populate('assignedTo', 'name email').sort({ createdAt: -1 })
  res.json(tasks)
}))

router.post('/', asyncHandler(async (req, res) => {
  const payload = getPayload(req.body)
  await validateAssignee(payload.assignedTo)

  const task = await Task.create(payload)
  await task.populate('assignedTo', 'name email')
  res.status(201).json(task)
}))

router.get('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const task = await Task.findById(req.params.id).populate('assignedTo', 'name email')
  if (!task) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  res.json(task)
}))

router.patch('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const payload = getPayload(req.body)
  await validateAssignee(payload.assignedTo)

  const task = await Task.findById(req.params.id)
  if (!task) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  task.set(payload)
  await task.save()
  await task.populate('assignedTo', 'name email')
  res.json(task)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const task = await Task.findByIdAndDelete(req.params.id)
  if (!task) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  res.status(204).end()
}))

export default router
