import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import taskRoutes from './routes/tasks.js'
import userRoutes from './routes/users.js'

const app = express()
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true)
      return
    }

    callback(new Error('Origin not allowed by CORS'))
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})
app.use('/api/users', userRoutes)
app.use('/api/tasks', taskRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error.message === 'Origin not allowed by CORS') {
    res.status(403).json({ error: 'Origin not allowed' })
    return
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    res.status(400).json({ error: 'Invalid JSON body' })
    return
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    res.status(400).json({ error: error.message })
    return
  }

  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: error.message })
    return
  }

  if (error.code === 11000) {
    res.status(409).json({ error: 'A record with that unique value already exists' })
    return
  }

  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
})

export default app
