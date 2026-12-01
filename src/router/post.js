import express from 'express'
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePostById,
  togglePostFavByUser,
  createPostCommentByUser,
  deletePostCommentByUser,
  addRatingToPostByUser,
  createPostRequestByUser,
  updateRequestStatusBySeller,
} from '../controllers/post.js'
import { sendError } from '../utils/errors.js'

const router = express.Router()

// Get all posts route
router.get('/', async (request, response) => {
  try {
    const posts = await getPosts(request.query, request.user)
    response.json({ posts })
  } catch (e) {
    sendError(response, e)
  }
})

// Ruta para obtener por ID
router.get('/:id', async (request, response) => {
  try {
    const post = await getPostById(request.params.id)
    response.json({ post })
  } catch (e) {
    sendError(response, e)
  }
})

// Ruta para crear
router.post('/', async (request, response) => {
  try {
    const createdPost = await createPost({
      data: {
        ...request.body,
        sellerId: request.user._id,
      },
      user: request.user,
    })
    response.json({ post: createdPost })
  } catch (e) {
    sendError(response, e)
  }
})

// Ruta para actualizar por ID
router.put('/:id', async (request, response) => {
  try {
    const updatedPost = await updatePost({
      id: request.params.id,
      data: request.body,
      user: request.user,
    })
    response.json(updatedPost)
  } catch (e) {
    sendError(response, e)
  }
})

// Ruta para eliminar por ID
router.delete('/:id', async (request, response) => {
  try {
    await deletePostById({ postId: request.params.id, user: request.user })
    response.json({ removed: true })
  } catch (e) {
    sendError(response, e)
  }
})

// ruta para favoritos
router.post('/:id/favs', async (request, response) => {
  try {
    await togglePostFavByUser(request.params.id, request.user)
    response.json(true)
  } catch (e) {
    sendError(response, e)
  }
})

// Comment post route
router.post('/:postId/comments', async (request, response) => {
  try {
    await createPostCommentByUser({
      postId: request.params.postId,
      data: request.body,
      user: request.user,
    })

    response.json(true)
  } catch (e) {
    sendError(response, e)
  }
})

// Delete comments route
router.delete('/comments/:commentId', async (request, response) => {
  try {
    await deletePostCommentByUser({
      commentId: request.params.commentId,
      user: request.user,
    })
    response.json(true)
  } catch (error) {
    sendError(response, error)
  }
})

// ruta para valoraciones
router.post('/valorations/:postId', async (request, response) => {
  try {
    await addRatingToPostByUser({
      postId: request.params.postId,
      user: request.user,
      data: request.body,
    })
    response.json(true)
  } catch (error) {
    sendError(response, error)
  }
})

// Request route
router.post('/:postId/request', async (request, response) => {
  try {
    await createPostRequestByUser({
      postId: request.params.postId,
      data: request.body,
      user: request.user,
    })
    response.json(true)
  } catch (error) {
    sendError(response, error)
  }
})

// Update request route
router.put('/:requestId/request', async (request, response) => {
  try {
    await updateRequestStatusBySeller({
      requestId: request.params.requestId,
      data: request.body,
      user: request.user,
    })
    response.json(true)
  } catch (error) {
    sendError(response, error)
  }
})

export default router
