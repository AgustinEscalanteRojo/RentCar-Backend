import express from 'express'
import postRouter from './src/router/post.js'
import authRouter from './src/router/auth.js'
import userRouter from './src/router/user.js'
import connectToDb from './src/services/db.js'
import dotenv from 'dotenv'
import { ensureAuthenticated } from './src/middelware/auth.js'
import { sendError } from './src/utils/errors.js'
import cors from 'cors'

dotenv.config()

const startApp = async () => {
  if (!process.env.TOKEN_SECRET) {
    console.error('Missing TOKEN_SECRET environment variable')
    process.exit(1)
  }

  const app = express()
  const port = process.env.PORT || 8080

  // CORS_ORIGIN: dominios del frontend separados por comas. Vacío = cualquiera
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : undefined
  app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined))

  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // Ruta pública para comprobar que el servidor está vivo (la usa Render)
  app.get(['/', '/health'], (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.use(ensureAuthenticated)

  app.use('/auth', authRouter)
  app.use('/posts', postRouter)
  app.use('/user', userRouter)

  // Ruta no encontrada
  app.use((_request, response) => {
    response.status(404).json('Not found')
  })

  // Errores no controlados (JSON mal formado, etc.)
  app.use((error, _request, response, _next) => {
    if (error?.type === 'entity.parse.failed') {
      return response.status(400).json('Invalid JSON')
    }
    sendError(response, error)
  })

  try {
    await connectToDb()
    app.listen(port, () => {
      console.log(`Server start in ${port} port`)
    })
  } catch (e) {
    console.log(e)
    process.exit(1)
  }
}

startApp()
