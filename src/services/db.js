import mongoose from 'mongoose'

const connectToDb = async () => {
  // En local usa Mongo en tu máquina; en producción, la URL de MongoDB Atlas
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/rentcar'

  console.log('Start DB connection..')
  await mongoose.connect(uri)
  console.log('Connected to DB')
}

export default connectToDb
