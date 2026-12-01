import Post from '../models/post.js'
import User from '../models/user.js'
import UserPostComment from '../models/userPostComment.js'
import UserPostValorations from '../models/userPostValoration.js'
import UserPostRequest from '../models/userPostRequest.js'
import {
  validatePostAvailableTimesData,
  validatePostImages,
} from '../utils/post.js'
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
} from '../utils/errors.js'
import { startOfDay, endOfDay } from 'date-fns'

const VALID_POST_TYPES = ['car', 'motorcycle', 'van']
const VALID_FUEL_TYPES = ['gas', 'electric']
const VALID_GEARBOX_TYPES = ['manual', 'automatic']
const VALID_STYLES = ['4x4', 'coupé', 'sedan', 'compact']
const VALID_STATUS = ['oculto', 'activo']
const VALID_REQUEST_STATUS = ['pending', 'approved', 'rejected', 'canceled']

// Escapa caracteres especiales para usar el texto del usuario dentro de una RegExp
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isOwnerOrAdmin = (ownerId, user) =>
  user.rol === 'admin' || ownerId.toString() === user._id.toString()

//Get all posts controller
/**
 * @return {Promise<object[]>}
 */
export const getPosts = async (filters, viewer) => {
  const filtersData = {}

  // Los anuncios ocultos solo los ven su propietario y el admin
  if (!viewer) {
    filtersData.status = { $ne: 'oculto' }
  } else if (viewer.rol !== 'admin') {
    filtersData.$or = [{ status: { $ne: 'oculto' } }, { sellerId: viewer._id }]
  }

  if (filters) {
    if (filters.type) {
      filtersData.type = String(filters.type)
    }

    if (filters.fuelType) {
      filtersData.fuelType = String(filters.fuelType)
    }

    if (filters.gearBoxType) {
      filtersData.gearBoxType = String(filters.gearBoxType)
    }

    if (filters.style) {
      filtersData.style = String(filters.style)
    }

    if (filters.name) {
      filtersData.name = {
        $regex: escapeRegex(filters.name),
        $options: 'i',
      }
    }

    if (filters.time) {
      filtersData.availableTimes = {
        $in: String(filters.time).split(','),
      }
    }
  }

  return Post.find(filtersData)
}

//Get post by id controller
/**
 * @param {string} id
 * @return {Promise<object>}
 */
export const getPostById = async (id) => {
  const post = await Post.findOne({ _id: id })

  if (!post) {
    throw notFound('Post not found')
  }

  const postValorations = await UserPostValorations.find({
    postId: post._id,
  })

  const rating = postValorations.reduce((accumulator, current) => {
    return accumulator + current.rate
  }, 0)

  const postComments = await UserPostComment.find({
    postId: post._id,
  })

  const postRequests = await UserPostRequest.find({
    postId: post._id,
  })

  const totalValorations = postValorations.length

  const averageRating = totalValorations > 0 ? rating / totalValorations : 0

  return {
    ...post.toObject(),
    comments: postComments,
    rating: averageRating,
    requests: postRequests,
  }
}

//Create post controller
/**
 * @param {object} data
 * @param {string} data.name
 * @param {"car" | "motorcycle" | "van"} data.type
 * @param {string} data.model
 * @param {string} data.plateNumber
 * @param {number} data.km
 * @param {number} data.carSeats
 * @param {"gas" | "electric" } data.fuelType
 * @param {"manual" | "automatic" } data.gearBoxType
 * @param {string} data.description
 * @param {"4x4" | "coupé" | "sedan" | "compact" } data.style
 * @param {string} data.sellerId
 * @param {"oculto" | "activo"} data.status
 * @param {object} data.availableTimes
 * @return {Promise<object>}
 */
export const createPost = async ({ data, user }) => {
  if (user.rol === 'customer') {
    throw forbidden("You don't have permission")
  }
  const {
    name,
    type,
    model,
    plateNumber,
    km,
    carSeats,
    fuelType,
    gearBoxType,
    description,
    style,
    sellerId,
    status,
    availableTimes,
    images,
  } = data

  if (!name || !type || !plateNumber || !sellerId) {
    throw badRequest('Missing required fields')
  }

  if (!VALID_POST_TYPES.includes(type)) {
    throw badRequest('This is not valid type')
  }

  const existPost = await Post.findOne({ name, type, sellerId })
  if (existPost) {
    throw conflict('This post already exist!')
  }

  if (fuelType && !VALID_FUEL_TYPES.includes(fuelType)) {
    throw badRequest('invalid fuel type')
  }

  if (gearBoxType && !VALID_GEARBOX_TYPES.includes(gearBoxType)) {
    throw badRequest('invalid gear box type')
  }

  if (style && !VALID_STYLES.includes(style)) {
    throw badRequest('invalid style')
  }

  if (status && !VALID_STATUS.includes(status)) {
    throw badRequest('invalid status')
  }

  if (availableTimes) {
    validatePostAvailableTimesData(availableTimes)
  }

  const cleanImages = images !== undefined ? validatePostImages(images) : []

  const post = new Post({
    name,
    type,
    model,
    plateNumber,
    km,
    carSeats,
    fuelType,
    gearBoxType,
    description,
    style,
    sellerId,
    status,
    availableTimes,
    images: cleanImages,
  })

  return post.save()
}

//Update post controller
/**
 * @param {string} id
 * @param {object} data  Mismos campos que createPost (todos opcionales)
 * @param {object} user
 * @return {Promise<object>}
 */
export const updatePost = async ({ id, data, user }) => {
  const {
    name,
    type,
    model,
    plateNumber,
    km,
    carSeats,
    fuelType,
    gearBoxType,
    description,
    style,
    status,
    availableTimes,
    images,
  } = data

  const post = await Post.findOne({ _id: id })
  if (!post) {
    throw notFound('Post not found')
  }

  // Comprobar permisos antes de tocar nada
  if (!isOwnerOrAdmin(post.sellerId, user)) {
    throw forbidden('you do not have permission')
  }

  if (type !== undefined && !VALID_POST_TYPES.includes(type)) {
    throw badRequest('This is not valid type')
  }
  if (fuelType !== undefined && !VALID_FUEL_TYPES.includes(fuelType)) {
    throw badRequest('invalid fuel type')
  }
  if (gearBoxType !== undefined && !VALID_GEARBOX_TYPES.includes(gearBoxType)) {
    throw badRequest('invalid gear box type')
  }
  if (style !== undefined && !VALID_STYLES.includes(style)) {
    throw badRequest('invalid style')
  }
  if (status !== undefined && !VALID_STATUS.includes(status)) {
    throw badRequest('invalid status')
  }
  if (availableTimes !== undefined) {
    validatePostAvailableTimesData(availableTimes)
  }
  const cleanImages = images !== undefined ? validatePostImages(images) : undefined

  // Solo se actualizan los campos que vienen en la petición (0 también es válido)
  const updates = {
    name,
    type,
    model,
    plateNumber,
    km,
    carSeats,
    fuelType,
    gearBoxType,
    description,
    style,
    status,
    availableTimes,
    images: cleanImages,
  }
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      post[key] = value
    }
  }

  await post.save()

  return post
}

//Delete post controller
/**
 * @param {string} postId
 * @param {object} user
 * @param {string} user._id
 * @param {'admin' | 'seller' | 'customer'} user.rol
 * @returns {Promise<boolean>}
 */
export const deletePostById = async ({ postId, user }) => {
  const post = await Post.findOne({ _id: postId })
  if (!post) {
    throw notFound('Post not found')
  }

  if (!isOwnerOrAdmin(post.sellerId, user)) {
    throw forbidden("You don't have permission")
  }

  await Post.deleteOne({ _id: postId })

  // Limpiar datos que dependen del coche borrado
  await Promise.all([
    UserPostComment.deleteMany({ postId }),
    UserPostValorations.deleteMany({ postId }),
    UserPostRequest.deleteMany({ postId }),
    User.updateMany({ favPosts: postId }, { $pull: { favPosts: postId } }),
  ])

  return true
}

//Favorite post controller
/**
 * @param {string} postId
 * @param {object} user
 * @param {object[]} user.favPosts
 */
export const togglePostFavByUser = async (postId, user) => {
  if (!postId) {
    throw badRequest('id is required')
  }
  const post = await Post.findOne({ _id: postId })
  if (!post) {
    throw notFound('Post not found')
  }

  const currentFavs = user.favPosts || []
  const existedFav = currentFavs.find(
    (currentId) => currentId.toString() === postId.toString()
  )

  let newFavList = []
  if (!existedFav) {
    newFavList = [...currentFavs, post._id]
  } else {
    newFavList = currentFavs.filter(
      (currentId) => currentId.toString() !== postId.toString()
    )
  }
  await User.updateOne({ _id: user._id }, { favPosts: newFavList })
}

// Create comment by user controller
/**
 * @param {string} postId
 * @param {object} user
 * @param {object} data
 */
export const createPostCommentByUser = async ({ postId, data, user }) => {
  if (user.rol === 'seller') {
    throw forbidden("you can't post being a seller")
  }
  if (!data.comment || !String(data.comment).trim()) {
    throw badRequest('missing require field')
  }

  const post = await Post.findOne({ _id: postId })
  if (!post) {
    throw notFound('Post not found')
  }

  const postComment = new UserPostComment({
    customerId: user._id,
    postId: post._id,
    comment: String(data.comment).trim(),
  })
  await postComment.save()
}

// Delete comment by user controller
/**
 * @param {string} commentId
 * @param {object} user
 * @param {'admin' | 'seller' | 'customer'} user.rol
 * @param {string} user._id
 * @returns {Promise<boolean>}
 */
export const deletePostCommentByUser = async ({ commentId, user }) => {
  const postComment = await UserPostComment.findOne({ _id: commentId })
  if (!postComment) {
    throw notFound('comment not found')
  }

  if (!isOwnerOrAdmin(postComment.customerId, user)) {
    throw forbidden("you don't have permission")
  }

  await UserPostComment.deleteOne({ _id: commentId })
}

//Rating by user controller
/**
 * @param {string} postId
 * @param {object} user
 * @param {object} data
 * @param {number} data.rate
 * @param {string} user._id
 */
export const addRatingToPostByUser = async ({ postId, data, user }) => {
  if (user.rol === 'seller') {
    throw forbidden("You can't rate posts being seller")
  }

  // 0 es una nota válida, por eso no se usa !data.rate
  if (data.rate === undefined || data.rate === null || data.rate === '') {
    throw badRequest('missing require field')
  }

  const formattedRate = Number(data.rate)

  if (isNaN(formattedRate)) {
    throw badRequest('invalid field')
  }

  if (formattedRate < 0 || formattedRate > 5) {
    throw badRequest('invalid range')
  }

  const post = await Post.findOne({ _id: postId })
  if (!post) {
    throw notFound('Post not found')
  }

  const hasRate = await UserPostValorations.findOne({
    customerId: user._id,
    postId: post._id,
  })

  if (hasRate) {
    throw conflict('You already rate this post!')
  }

  const postRating = new UserPostValorations({
    customerId: user._id,
    postId: post._id,
    rate: formattedRate,
  })
  await postRating.save()
}

// Add request
/**
 * @param {string} postId
 * @param {object} data
 * @param {string} data.weekDay
 */
export const createPostRequestByUser = async ({ postId, data, user }) => {
  if (user.rol === 'seller') {
    throw forbidden("You can't book a vehicle being seller")
  }

  if (!postId || !data.weekDay) {
    throw badRequest('Missing some fields')
  }

  const post = await Post.findOne({ _id: postId })
  if (!post) {
    throw notFound('Post not found')
  }

  if (!post.availableTimes.includes(data.weekDay)) {
    throw badRequest(`This ${data.weekDay} is not available to this post`)
  }

  const isRequested = await UserPostRequest.findOne({
    postId: post._id,
    weekDay: data.weekDay,
    createdAt: {
      $gte: startOfDay(new Date()),
      $lte: endOfDay(new Date()),
    },
    status: 'approved',
  })

  if (isRequested) {
    throw conflict('The date is already booked')
  }

  // El estado inicial siempre es "pending": el cliente no puede auto-aprobarse
  const postRequest = new UserPostRequest({
    postId: post._id,
    customerId: user._id,
    status: 'pending',
    weekDay: data.weekDay,
  })

  await postRequest.save()
}

// Update request
/**
 * - Cliente: solo puede cancelar SUS reservas.
 * - Vendedor: solo puede aprobar/rechazar reservas de SUS coches.
 * - Admin: puede cualquier cambio.
 * @param {string} requestId
 * @param {object} data
 * @param {'approved' | 'pending' | 'rejected' | 'canceled'} data.status
 */
export const updateRequestStatusBySeller = async ({
  data,
  requestId,
  user,
}) => {
  const postRequest = await UserPostRequest.findOne({ _id: requestId })

  if (!postRequest) {
    throw notFound('Post request not found')
  }

  if (!data.status) {
    throw badRequest('Missing some fields')
  }

  if (!VALID_REQUEST_STATUS.includes(data.status)) {
    throw badRequest('invalid status')
  }

  if (user.rol === 'customer') {
    if (user._id.toString() !== postRequest.customerId.toString()) {
      throw forbidden('You dont have permission')
    }
    if (data.status !== 'canceled') {
      throw forbidden('You can only cancel your requests')
    }
  }

  if (user.rol === 'seller') {
    const post = await Post.findOne({ _id: postRequest.postId })
    if (!post || post.sellerId.toString() !== user._id.toString()) {
      throw forbidden('You arent the author of the post')
    }
  }

  if (data.status === 'approved') {
    // Al aprobar una reserva se rechazan las demás del mismo coche, día y fecha
    await UserPostRequest.updateMany(
      {
        _id: { $ne: postRequest._id },
        weekDay: postRequest.weekDay,
        postId: postRequest.postId,
        createdAt: {
          $gte: startOfDay(postRequest.createdAt),
          $lte: endOfDay(postRequest.createdAt),
        },
      },
      { status: 'rejected' }
    )
  }

  postRequest.status = data.status
  await postRequest.save()

  return postRequest
}
