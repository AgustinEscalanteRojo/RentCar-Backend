import express from 'express'
import { login, signup } from '../controllers/auth.js'
import { sendError } from '../utils/errors.js'

const router = express.Router()

// Ruta para el inicio de sesión
router.post('/login', async (request, response) => {
  try {
    const token = await login(request.body)
    response.json(token)
  } catch (e) {
    sendError(response, e)
  }
})

// Ruta para el registro de usuarios
router.post('/signup', async (request, response) => {
  try {
    const token = await signup(request.body)
    response.status(201).json(token)
  } catch (e) {
    sendError(response, e)
  }
})

export default router
