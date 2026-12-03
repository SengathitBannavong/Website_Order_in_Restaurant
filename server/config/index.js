import 'dotenv/config';
import mongoose from 'mongoose';

const port = process.env.PORT || 4000;

const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;

for (const [name, value] of Object.entries({ MONGODB_URI, JWT_SECRET })) {
    if (!value) {
        console.error(`❌ Missing required environment variable ${name}`);
        process.exit(1);
    }
}

const connectDB = async () => {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully!');
    return mongoose.connection;
}

const config = {
    port,
    connectDB,
    jwtSecret: JWT_SECRET,
    mongoUri: MONGODB_URI
}

export default config;
