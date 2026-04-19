import mongoose from 'mongoose'

// Global connection promise to prevent multiple connection attempts
let connectionPromise = null
let isConnected = false

const connectDB = async () => {
  try {
    // If already connected, return existing connection
    if (isConnected && mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB Already Connected')
      return mongoose.connection
    }

    // If connection attempt is in progress, wait for it
    if (connectionPromise) {
      console.log('⏳ Waiting for existing connection attempt...')
      await connectionPromise
      if (isConnected) {
        return mongoose.connection
      }
    }

    // Start new connection attempt
    connectionPromise = (async () => {
      try {
        // Use local MongoDB or Atlas URI from .env
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-tutor-screener'

        console.log('🔄 Connecting to MongoDB...')

        const conn = await mongoose.connect(mongoUri, {
          // Connection options
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 10000, // Increased timeout
          socketTimeoutMS: 45000,
          // Retry options
          retryWrites: true,
          retryReads: true,
        })

        isConnected = true
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`)

        // Handle connection events
        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB Runtime Error:', err.message)
          isConnected = false
        })

        mongoose.connection.on('disconnected', () => {
          console.log('⚠️ MongoDB Disconnected')
          isConnected = false
          connectionPromise = null
        })

        mongoose.connection.on('reconnected', () => {
          console.log('✅ MongoDB Reconnected')
          isConnected = true
        })

        return conn
      } catch (error) {
        connectionPromise = null
        throw error
      }
    })()

    return await connectionPromise
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message)
    console.log('💡 For Atlas: Check IP whitelist at https://cloud.mongodb.com')
    console.log('💡 For local: Install MongoDB and start service')

    // Don't throw in development - let server continue
    if (process.env.NODE_ENV === 'production') {
      throw error
    }

    return null
  }
}

export default connectDB
