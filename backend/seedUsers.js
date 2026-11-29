import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGO_URI in backend/.env');
  process.exit(1);
}

await mongoose.connect(uri);

const accounts = [
  {
    name: 'Masjid Admin',
    username: 'admin',
    password: process.env.ADMIN_PASSWORD || '9778422315',
    role: 'admin',
  },
  {
    name: 'Committee User',
    username: 'user',
    password: process.env.VIEWER_PASSWORD || '9778422311',
    role: 'viewer',
  },
];

for (const acc of accounts) {
  const existing = await User.findOne({ username: acc.username.toLowerCase() });
  if (!existing) {
    await User.create(acc);
    console.log(`Inserted ${acc.role} user: ${acc.username}`);
  } else {
    existing.name = acc.name;
    existing.role = acc.role;
    existing.password = acc.password;
    await existing.save();
    console.log(`Updated ${acc.role} user: ${acc.username}`);
  }
}

await mongoose.disconnect();