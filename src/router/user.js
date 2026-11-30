import express from 'express'
import {
  getUsers,
  removeUserById,
  getRequestByUser,
} from '../controllers/user.js'
import { sendError } from '../utils/errors.js'

const router = express.Router()

// Get all users route (only admin)
router.get('/', async (request, response) => {
  try {
    const users = await getUsers(request.user)
    response.json({ users })
  } catch (error) {
    sendError(response, error)
  }
})

router.get('/me', async (request, response) => {
  try {
    response.json(request.user)
  } catch (error) {
    sendError(response, error)
  }
})

router.get('/me/request', async (request, response) => {
  try {
    const postsRequests = await getRequestByUser(request.user)
    response.json(postsRequests)
  } catch (error) {
    sendError(response, error)
  }
})

// Delete user by id route (only admin)
router.delete('/:id', async (request, response) => {
  try {
    await removeUserById(request.params.id, request.user)
    response.json({ removed: true })
  } catch (error) {
    sendError(response, error)
  }
})

export default router
