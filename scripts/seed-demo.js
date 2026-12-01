/**
 * Datos de demostración para el portfolio.
 *
 * Crea dos cuentas de prueba (propietaria y cliente), vehículos con fotos,
 * comentarios, valoraciones y reservas. Se puede ejecutar varias veces:
 * primero borra lo que creó la vez anterior y lo vuelve a crear desde cero.
 * Solo toca las cuentas de demostración y sus datos; nada más.
 *
 * Uso:  yarn seed          (usa MONGODB_URI del entorno o del archivo .env)
 */
import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/user.js'
import Post from '../src/models/post.js'
import UserPostComment from '../src/models/userPostComment.js'
import UserPostRequest from '../src/models/userPostRequest.js'
import UserPostValoration from '../src/models/userPostValoration.js'

// Cuentas públicas de demostración (aparecen en el README para que cualquiera pueda probar la web)
const DEMO_PASSWORD = 'demo1234'

const DEMO_USERS = {
  owner: {
    email: 'propietaria@rentcar.demo',
    firstName: 'Lucía',
    lastName: 'Martín',
    rol: 'seller',
  },
  owner2: {
    email: 'propietario2@rentcar.demo',
    firstName: 'Javier',
    lastName: 'Ruiz',
    rol: 'seller',
  },
  customer: {
    email: 'cliente@rentcar.demo',
    firstName: 'Marta',
    lastName: 'Gómez',
    rol: 'customer',
  },
  customer2: {
    email: 'cliente2@rentcar.demo',
    firstName: 'Pablo',
    lastName: 'Serrano',
    rol: 'customer',
  },
}

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`

const VEHICLES = [
  {
    owner: 'owner',
    name: 'Fiat 500 para moverte por el centro',
    type: 'car',
    model: 'Fiat 500 1.2',
    plateNumber: '4821 KLM',
    km: 48000,
    carSeats: 4,
    fuelType: 'gas',
    gearBoxType: 'manual',
    style: 'compact',
    description:
      'Pequeño, gasta poco y se aparca en cualquier hueco. Ideal para hacer recados o ir a la playa un fin de semana. Se recoge en Triana.',
    images: [photo('1549317661-bd32c8ce0db2')],
    availableTimes: ['Friday', 'Saturday', 'Sunday'],
  },
  {
    owner: 'owner',
    name: 'Tesla Model 3 eléctrico',
    type: 'car',
    model: 'Model 3 Long Range',
    plateNumber: '1307 MNP',
    km: 32000,
    carSeats: 5,
    fuelType: 'electric',
    gearBoxType: 'automatic',
    style: 'sedan',
    description:
      'Autonomía real de unos 450 km. Se entrega con la batería al 90 % y el cable de carga. Pide que se devuelva por encima del 30 %.',
    images: [photo('1560958089-b8a1929cea89'), photo('1606016159991-dfe4f2746ad5')],
    availableTimes: ['Monday', 'Tuesday', 'Wednesday', 'Saturday'],
  },
  {
    owner: 'owner',
    name: 'Volkswagen Polo, cómodo y económico',
    type: 'car',
    model: 'Polo 1.0 TSI',
    plateNumber: '9054 JHT',
    km: 76000,
    carSeats: 5,
    fuelType: 'gas',
    gearBoxType: 'manual',
    style: 'compact',
    description: 'Coche de diario en muy buen estado, con aire acondicionado y Bluetooth. Maletero amplio.',
    images: [photo('1541899481282-d53bffe3c35d')],
    availableTimes: ['Tuesday', 'Thursday', 'Sunday'],
  },
  {
    owner: 'owner',
    name: 'Furgoneta camper clásica',
    type: 'van',
    model: 'Volkswagen T2',
    plateNumber: '2290 BBF',
    km: 210000,
    carSeats: 4,
    fuelType: 'gas',
    gearBoxType: 'manual',
    description:
      'Camper restaurada con cama, mesa y nevera. Va tranquila, pensada para escapadas cortas sin prisa. Incluye toldo.',
    images: [photo('1527786356703-4b100091cd2c')],
    availableTimes: ['Friday', 'Saturday', 'Sunday'],
  },
  {
    owner: 'owner2',
    name: 'Furgoneta camper equipada',
    type: 'van',
    model: 'Mercedes Sprinter',
    plateNumber: '6718 LCW',
    km: 98000,
    carSeats: 4,
    fuelType: 'gas',
    gearBoxType: 'automatic',
    description:
      'Camper moderna con ducha exterior, placa solar y cocina de gas. Perfecta para un fin de semana en la sierra.',
    images: [photo('1513311068348-19c8fbdc0bb6')],
    availableTimes: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  {
    owner: 'owner2',
    name: 'Ford Mustang para un día especial',
    type: 'car',
    model: 'Mustang GT 5.0',
    plateNumber: '5550 KZX',
    km: 41000,
    carSeats: 4,
    fuelType: 'gas',
    gearBoxType: 'automatic',
    style: 'coupé',
    description: 'Para una boda, un cumpleaños o simplemente darte el capricho. Se pide carné con más de 5 años de antigüedad.',
    images: [photo('1494976388531-d1058494cdd8'), photo('1494905998402-395d579af36f')],
    availableTimes: ['Saturday'],
  },
  {
    owner: 'owner2',
    name: 'Pick-up 4x4 para el campo',
    type: 'car',
    model: 'Toyota Tacoma',
    plateNumber: '3462 HRD',
    km: 120000,
    carSeats: 5,
    fuelType: 'gas',
    gearBoxType: 'manual',
    style: '4x4',
    description: 'Tracción total y caja abierta. Va bien para mudanzas pequeñas o caminos de tierra.',
    images: [photo('1559416523-140ddc3d238c')],
    availableTimes: ['Monday', 'Wednesday', 'Friday'],
  },
  {
    owner: 'owner2',
    name: 'Royal Enfield Classic 350',
    type: 'motorcycle',
    model: 'Classic 350',
    plateNumber: '8123 LGM',
    km: 15000,
    carSeats: 2,
    fuelType: 'gas',
    gearBoxType: 'manual',
    description: 'Moto tranquila de estilo clásico, cómoda para ir con acompañante. Se dejan dos cascos.',
    images: [photo('1622185135505-2d795003994a')],
    availableTimes: ['Saturday', 'Sunday'],
  },
  {
    owner: 'owner',
    name: 'Ducati deportiva',
    type: 'motorcycle',
    model: 'Panigale V2',
    plateNumber: '0917 MBS',
    km: 9000,
    carSeats: 2,
    fuelType: 'gas',
    gearBoxType: 'manual',
    description: 'Solo para gente con experiencia en motos grandes (carné A). Se entrega con casco y guantes.',
    images: [photo('1568772585407-9361f9bf3a87')],
    availableTimes: ['Wednesday', 'Sunday'],
  },
]

// Opiniones de las cuentas cliente: [índice del vehículo, cliente, nota, comentario]
const REVIEWS = [
  [0, 'customer', 5, 'Lo usé un sábado para ir a la playa. Limpio y con el depósito lleno, como prometía.'],
  [0, 'customer2', 4, 'Muy práctico para el centro. La entrega fue puntual.'],
  [1, 'customer', 5, 'Primera vez con un eléctrico y Lucía me explicó todo. Repetiría sin dudarlo.'],
  [3, 'customer2', 4, 'Una escapada de lo más bonita. Va despacio, pero ese es su encanto.'],
  [4, 'customer', 5, 'Totalmente equipada, no le faltaba nada. Javier muy atento.'],
  [5, 'customer2', 5, 'Lo alquilé para mi boda y fue un acierto.'],
  [7, 'customer', 4, 'Moto muy cómoda. Los cascos estaban en perfecto estado.'],
]

// Reservas de ejemplo para que los propietarios tengan algo que gestionar
const REQUESTS = [
  [0, 'customer', 'Saturday', 'approved'],
  [1, 'customer', 'Monday', 'pending'],
  [3, 'customer2', 'Friday', 'pending'],
  [5, 'customer', 'Saturday', 'rejected'],
  [4, 'customer2', 'Sunday', 'approved'],
]

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

const hostOf = (uri) => {
  try {
    return new URL(uri.replace(/^mongodb(\+srv)?:/, 'http:')).host
  } catch {
    return '(desconocido)'
  }
}

const removePreviousDemo = async () => {
  const emails = Object.values(DEMO_USERS).map((u) => u.email)
  const users = await User.find({ email: { $in: emails } }, '_id')
  const userIds = users.map((u) => u._id)
  const posts = await Post.find({ sellerId: { $in: userIds } }, '_id')
  const postIds = posts.map((p) => p._id)

  const byDemo = { $or: [{ postId: { $in: postIds } }, { customerId: { $in: userIds } }] }
  await Promise.all([
    UserPostComment.deleteMany(byDemo),
    UserPostValoration.deleteMany(byDemo),
    UserPostRequest.deleteMany(byDemo),
    // Quita esos vehículos de los favoritos de cualquier usuario
    User.updateMany({ favPosts: { $in: postIds } }, { $pull: { favPosts: { $in: postIds } } }),
  ])
  await Post.deleteMany({ _id: { $in: postIds } })
  await User.deleteMany({ _id: { $in: userIds } })

  return { users: userIds.length, posts: postIds.length }
}

const seed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/rentcar'
  console.log(`Conectando a ${hostOf(uri)}…`)
  await mongoose.connect(uri)

  const removed = await removePreviousDemo()
  if (removed.users || removed.posts) {
    console.log(`Borrada la demo anterior: ${removed.users} cuentas y ${removed.posts} vehículos`)
  }

  const password = await bcrypt.hash(DEMO_PASSWORD, 10)
  const users = {}
  for (const [key, data] of Object.entries(DEMO_USERS)) {
    users[key] = await User.create({ ...data, password, createdAt: daysAgo(60) })
  }

  const posts = []
  for (const [index, { owner, ...data }] of VEHICLES.entries()) {
    posts.push(
      await Post.create({
        ...data,
        sellerId: users[owner]._id,
        status: 'activo',
        createdAt: daysAgo(40 - index * 3),
      })
    )
  }

  for (const [index, [postIndex, customer, rate, comment]] of REVIEWS.entries()) {
    const common = { postId: posts[postIndex]._id, customerId: users[customer]._id, createdAt: daysAgo(14 - index) }
    await UserPostValoration.create({ ...common, rate })
    await UserPostComment.create({ ...common, comment })
  }

  for (const [index, [postIndex, customer, weekDay, status]] of REQUESTS.entries()) {
    await UserPostRequest.create({
      postId: posts[postIndex]._id,
      customerId: users[customer]._id,
      weekDay,
      status,
      createdAt: daysAgo(5 - index),
    })
  }

  users.customer.favPosts = [posts[1]._id, posts[4]._id]
  await users.customer.save()

  console.log(
    `Listo: ${Object.keys(users).length} cuentas, ${posts.length} vehículos, ` +
      `${REVIEWS.length} opiniones y ${REQUESTS.length} reservas.`
  )
}

seed()
  .catch((error) => {
    console.error('No se han podido crear los datos de demostración:', error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
