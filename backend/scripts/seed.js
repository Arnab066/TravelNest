import fs from 'fs';
import dotenv from 'dotenv';
import { connectDB, isLocalMock, localDbPath } from '../config/db.js';
import { defaultDbData } from '../data/defaultData.js';
import { UserModel, ListingModel, BookingModel, ReviewModel } from '../models/dbStore.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('🌱 Starting TravelNest DB seeding...');
    await connectDB();

    if (!isLocalMock) {
      const { MongooseUser, MongooseListing, MongooseBooking, MongooseReview } = await import(
        '../models/mongooseModels.js'
      );
      await Promise.all([
        MongooseUser.deleteMany({}),
        MongooseListing.deleteMany({}),
        MongooseBooking.deleteMany({}),
        MongooseReview.deleteMany({})
      ]);

      const userIdMap = {};
      for (const u of defaultDbData.users) {
        const { _id, ...rest } = u;
        const created = await UserModel.create(rest);
        userIdMap[_id] = created._id;
      }

      const listingIdMap = {};
      for (const l of defaultDbData.listings) {
        const { _id, hostId, ...rest } = l;
        const created = await ListingModel.create({
          ...rest,
          hostId: userIdMap[hostId]
        });
        listingIdMap[_id] = created._id;
      }

      for (const b of defaultDbData.bookings) {
        const { _id, propertyId, guestId, hostId, ...rest } = b;
        await BookingModel.create({
          ...rest,
          propertyId: listingIdMap[propertyId],
          guestId: userIdMap[guestId],
          hostId: userIdMap[hostId]
        });
      }

      console.log(`🏡 Seeded ${defaultDbData.listings.length} listings into MongoDB.`);
    } else {
      fs.writeFileSync(localDbPath, JSON.stringify(defaultDbData, null, 2), 'utf-8');
      console.log(`🏡 Seeded ${defaultDbData.listings.length} listings into ${localDbPath}.`);
    }

    console.log('👤 Demo accounts:\n  - Guest: guest@travelnest.com / password123\n  - Host:  host@travelnest.com / password123');
    console.log('✅ Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
