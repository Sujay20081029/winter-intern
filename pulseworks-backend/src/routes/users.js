import { Router } from 'express'
import mongoose from 'mongoose'
import asyncHandler from '../middleware/asyncHandler.js'
import User from '../models/User.js'

const router = Router()
const writableFields = ['name', 'email', 'age']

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

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid user id')
    error.status = 400
    throw error
  }
}

router.get('/', asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.json(users)
}))

router.post('/', asyncHandler(async (req, res) => {
  const user = await User.create(getPayload(req.body))
  res.status(201).json(user)
}))

router.get('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  res.json(user)
}))

router.patch('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const payload = getPayload(req.body)
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  user.set(payload)
  await user.save()
  res.json(user)
}))

router.delete('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id)
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }

  res.status(204).end()
}))

export default router
