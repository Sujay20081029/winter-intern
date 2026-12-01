import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'

const port = Number(process.env.PORT ?? 3000)
const mongoUri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/pulseworks'

try {
  await mongoose.connect(mongoUri)
  app.listen(port, () => {
    console.log(`PulseWorks API listening on port ${port}`)
  })
} catch (error) {
  console.error('Failed to connect to MongoDB:', error)
  process.exitCode = 1
}
