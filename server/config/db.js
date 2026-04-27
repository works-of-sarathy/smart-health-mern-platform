import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGOURI);
    console.log('MongoDB Connected');
  } catch (err) {
    console.error('DB ERROR:', err.message);
    process.exit(1);
  }
};

console.log('Mongo URI exists:', !!process.env.MONGOURI);
console.log('Mongo URI preview:', process.env.MONGOURI?.slice(0, 30));

export default connectDB;