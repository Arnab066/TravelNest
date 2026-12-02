import mongoose from 'mongoose';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { defaultDbData } from '../data/defaultData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export let isLocalMock = false;
export const localDbPath = process.env.VERCEL
  ? path.join(os.tmpdir(), 'local_db.json')
  : path.join(__dirname, '..', 'data', 'local_db.json');

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.log('⚠️  No MONGO_URI found in environment variables.');
    console.log('⚡ Using Local JSON Mock Database...');
    isLocalMock = true;
    initializeLocalDb();
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('🚀 Connected to MongoDB successfully.');
    isLocalMock = false;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error.message);
    console.log('⚡ Falling back to Local JSON Mock Database...');
    isLocalMock = true;
    initializeLocalDb();
  }
}

function initializeLocalDb() {
  try {
    const dataDir = path.dirname(localDbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    let currentData;
    if (fs.existsSync(localDbPath)) {
      try {
        currentData = JSON.parse(fs.readFileSync(localDbPath, 'utf-8'));
      } catch (e) {
        currentData = null;
      }
    }

    const isValidV2Schema =
      currentData &&
      Array.isArray(currentData.listings) &&
      currentData.listings.length > 0 &&
      typeof currentData.listings[0].location === 'object' &&
      'pricePerNight' in currentData.listings[0];

    if (!isValidV2Schema) {
      fs.writeFileSync(localDbPath, JSON.stringify(defaultDbData, null, 2), 'utf-8');
      console.log('📦 Initialized local_db.json with upgraded v2 listings, coordinates, and photos.');
    } else {
      console.log('📦 Loaded existing local_db.json database.');
    }
  } catch (err) {
    console.error('Error initializing local DB:', err.message);
  }
}
