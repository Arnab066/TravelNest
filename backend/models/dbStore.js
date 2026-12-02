import fs from 'fs';
import { isLocalMock, localDbPath } from '../config/db.js';
import { defaultDbData } from '../data/defaultData.js';
import {
  MongooseUser,
  MongooseListing,
  MongooseBooking,
  MongooseReview
} from './mongooseModels.js';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function readLocalDb() {
  try {
    if (fs.existsSync(localDbPath)) {
      const data = fs.readFileSync(localDbPath, 'utf-8');
      const db = JSON.parse(data);
      if (db.listings && db.listings.length > 0 && typeof db.listings[0].location === 'object') {
        return db;
      }
    }
    const seeded = clone(defaultDbData);
    writeLocalDb(seeded);
    return seeded;
  } catch (error) {
    console.error('Error reading local JSON database:', error);
    return clone(defaultDbData);
  }
}

function writeLocalDb(data) {
  try {
    fs.writeFileSync(localDbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to local JSON database:', error);
  }
}

function generateId() {
  const part = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
  return part() + part() + part();
}

function sanitizeUser(user) {
  if (!user) return null;
  const plain = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete plain.password;
  return plain;
}

function populateUserInDoc(userId, db) {
  if (!userId) return null;
  const user = db.users.find((u) => u._id.toString() === userId.toString());
  return sanitizeUser(user);
}

function populateListingInDoc(propertyId, db) {
  if (!propertyId) return null;
  const listing = db.listings.find((l) => l._id.toString() === propertyId.toString());
  if (!listing) return null;
  const host = populateUserInDoc(listing.hostId, db);
  return { ...listing, host };
}

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
}

function matchValue(docVal, queryVal) {
  if (queryVal && typeof queryVal === 'object' && !Array.isArray(queryVal) && !(queryVal instanceof Date)) {
    if ('$in' in queryVal) {
      return queryVal.$in.map(String).includes(String(docVal));
    }
    if ('$nin' in queryVal) {
      return !queryVal.$nin.map(String).includes(String(docVal));
    }
    if ('$gte' in queryVal && Number(docVal) < Number(queryVal.$gte)) return false;
    if ('$lte' in queryVal && Number(docVal) > Number(queryVal.$lte)) return false;
    if ('$gt' in queryVal && Number(docVal) <= Number(queryVal.$gt)) return false;
    if ('$lt' in queryVal && Number(docVal) >= Number(queryVal.$lt)) return false;
    if ('$all' in queryVal) {
      const arr = Array.isArray(docVal) ? docVal.map((v) => v.toLowerCase()) : [];
      return queryVal.$all.every((needed) => arr.includes(String(needed).toLowerCase()));
    }
    if ('$regex' in queryVal) {
      const re = new RegExp(queryVal.$regex, queryVal.$options || 'i');
      return re.test(String(docVal || ''));
    }
    return true;
  }
  return String(docVal) === String(queryVal);
}

function getNested(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function matchesQuery(doc, query) {
  for (const [key, val] of Object.entries(query)) {
    if (key === '$or' && Array.isArray(val)) {
      const anyMatch = val.some((sub) => matchesQuery(doc, sub));
      if (!anyMatch) return false;
      continue;
    }
    const docVal = key.includes('.') ? getNested(doc, key) : doc[key];
    if (!matchValue(docVal, val)) return false;
  }
  return true;
}

// USER MODEL ADAPTER
export const UserModel = {
  async find(query = {}) {
    if (!isLocalMock) return MongooseUser.find(query).lean();
    const db = readLocalDb();
    return db.users.filter((u) => matchesQuery(u, query));
  },

  async findOne(query = {}) {
    if (!isLocalMock) return MongooseUser.findOne(query).lean();
    const db = readLocalDb();
    return db.users.find((u) => matchesQuery(u, query)) || null;
  },

  async findById(id) {
    if (!isLocalMock) return MongooseUser.findById(id).lean();
    const db = readLocalDb();
    return db.users.find((u) => u._id.toString() === id.toString()) || null;
  },

  async create(userData) {
    const normalized = {
      avatar: '',
      phone: '',
      role: userData.isHost || userData.role === 'host' ? 'host' : 'guest',
      isHost: Boolean(userData.isHost || userData.role === 'host'),
      ...userData
    };
    if (!isLocalMock) {
      const created = await MongooseUser.create(normalized);
      return toPlain(created);
    }
    const db = readLocalDb();
    const newUser = {
      _id: generateId(),
      createdAt: new Date().toISOString(),
      ...normalized
    };
    db.users.push(newUser);
    writeLocalDb(db);
    return newUser;
  },

  async findByIdAndUpdate(id, updateData, options = { new: true }) {
    if (!isLocalMock) {
      return MongooseUser.findByIdAndUpdate(id, updateData, options).lean();
    }
    const db = readLocalDb();
    const idx = db.users.findIndex((u) => u._id.toString() === id.toString());
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updateData };
    writeLocalDb(db);
    return db.users[idx];
  }
};

// LISTING (PROPERTY) MODEL ADAPTER
export const ListingModel = {
  async find(query = {}, populateHost = false) {
    if (!isLocalMock) {
      let q = MongooseListing.find(query);
      if (populateHost) {
        q = q.populate('hostId', 'name email avatar phone role isHost createdAt');
      }
      const docs = await q.lean();
      return docs.map((d) => ({
        ...d,
        host: populateHost && d.hostId && typeof d.hostId === 'object' ? d.hostId : undefined,
        hostId: d.hostId?._id ? d.hostId._id.toString() : d.hostId?.toString()
      }));
    }

    const db = readLocalDb();
    let results = db.listings.filter((l) => matchesQuery(l, query));
    if (populateHost) {
      results = results.map((listing) => ({
        ...listing,
        host: populateUserInDoc(listing.hostId, db)
      }));
    }
    return results;
  },

  async findById(id, populateHost = false) {
    if (!isLocalMock) {
      let q = MongooseListing.findById(id);
      if (populateHost) {
        q = q.populate('hostId', 'name email avatar phone role isHost createdAt');
      }
      const doc = await q.lean();
      if (!doc) return null;
      return {
        ...doc,
        host: populateHost && doc.hostId && typeof doc.hostId === 'object' ? doc.hostId : undefined,
        hostId: doc.hostId?._id ? doc.hostId._id.toString() : doc.hostId?.toString()
      };
    }

    const db = readLocalDb();
    const listing = db.listings.find((l) => l._id.toString() === id.toString());
    if (!listing) return null;
    if (populateHost) {
      return { ...listing, host: populateUserInDoc(listing.hostId, db) };
    }
    return listing;
  },

  async create(listingData) {
    if (!isLocalMock) {
      const created = await MongooseListing.create(listingData);
      return toPlain(created);
    }
    const db = readLocalDb();
    const newListing = {
      _id: generateId(),
      images: [],
      amenities: [],
      cleaningFee: 0,
      isActive: true,
      ratingAverage: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      ...listingData
    };
    db.listings.push(newListing);
    writeLocalDb(db);
    return newListing;
  },

  async findByIdAndUpdate(id, updateData, options = { new: true }) {
    if (!isLocalMock) {
      return MongooseListing.findByIdAndUpdate(id, updateData, options).lean();
    }
    const db = readLocalDb();
    const idx = db.listings.findIndex((l) => l._id.toString() === id.toString());
    if (idx === -1) return null;
    db.listings[idx] = { ...db.listings[idx], ...updateData };
    writeLocalDb(db);
    return db.listings[idx];
  },

  async findByIdAndDelete(id) {
    if (!isLocalMock) {
      await MongooseBooking.deleteMany({ propertyId: id });
      await MongooseReview.deleteMany({ propertyId: id });
      return MongooseListing.findByIdAndDelete(id).lean();
    }
    const db = readLocalDb();
    const before = db.listings.length;
    db.listings = db.listings.filter((l) => l._id.toString() !== id.toString());
    db.bookings = db.bookings.filter((b) => b.propertyId.toString() !== id.toString());
    db.reviews = db.reviews.filter((r) => r.propertyId.toString() !== id.toString());
    writeLocalDb(db);
    return before > db.listings.length;
  }
};

// BOOKING MODEL ADAPTER
export const BookingModel = {
  async find(query = {}, populateFields = false) {
    if (!isLocalMock) {
      let q = MongooseBooking.find(query).sort({ createdAt: -1 });
      if (populateFields) {
        q = q
          .populate('propertyId')
          .populate('guestId', 'name email avatar phone')
          .populate('hostId', 'name email avatar phone');
      }
      const docs = await q.lean();
      return docs.map((d) => ({
        ...d,
        property: populateFields && d.propertyId && typeof d.propertyId === 'object' ? d.propertyId : undefined,
        guest: populateFields && d.guestId && typeof d.guestId === 'object' ? d.guestId : undefined,
        host: populateFields && d.hostId && typeof d.hostId === 'object' ? d.hostId : undefined,
        propertyId: d.propertyId?._id ? d.propertyId._id.toString() : d.propertyId?.toString(),
        guestId: d.guestId?._id ? d.guestId._id.toString() : d.guestId?.toString(),
        hostId: d.hostId?._id ? d.hostId._id.toString() : d.hostId?.toString()
      }));
    }

    const db = readLocalDb();
    let results = db.bookings
      .filter((b) => matchesQuery(b, query))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (populateFields) {
      results = results.map((booking) => ({
        ...booking,
        property: populateListingInDoc(booking.propertyId, db),
        guest: populateUserInDoc(booking.guestId, db),
        host: populateUserInDoc(booking.hostId, db)
      }));
    }
    return results;
  },

  async findById(id, populateFields = false) {
    if (!isLocalMock) {
      let q = MongooseBooking.findById(id);
      if (populateFields) {
        q = q
          .populate('propertyId')
          .populate('guestId', 'name email avatar phone')
          .populate('hostId', 'name email avatar phone');
      }
      const d = await q.lean();
      if (!d) return null;
      return {
        ...d,
        property: populateFields && d.propertyId && typeof d.propertyId === 'object' ? d.propertyId : undefined,
        guest: populateFields && d.guestId && typeof d.guestId === 'object' ? d.guestId : undefined,
        host: populateFields && d.hostId && typeof d.hostId === 'object' ? d.hostId : undefined,
        propertyId: d.propertyId?._id ? d.propertyId._id.toString() : d.propertyId?.toString(),
        guestId: d.guestId?._id ? d.guestId._id.toString() : d.guestId?.toString(),
        hostId: d.hostId?._id ? d.hostId._id.toString() : d.hostId?.toString()
      };
    }

    const db = readLocalDb();
    const booking = db.bookings.find((b) => b._id.toString() === id.toString());
    if (!booking) return null;
    if (populateFields) {
      return {
        ...booking,
        property: populateListingInDoc(booking.propertyId, db),
        guest: populateUserInDoc(booking.guestId, db),
        host: populateUserInDoc(booking.hostId, db)
      };
    }
    return booking;
  },

  async create(bookingData) {
    if (!isLocalMock) {
      const created = await MongooseBooking.create(bookingData);
      return toPlain(created);
    }
    const db = readLocalDb();
    const newBooking = {
      _id: generateId(),
      status: 'confirmed',
      paymentStatus: 'paid',
      createdAt: new Date().toISOString(),
      ...bookingData
    };
    db.bookings.push(newBooking);
    writeLocalDb(db);
    return newBooking;
  },

  async findByIdAndUpdate(id, updateData, options = { new: true }) {
    if (!isLocalMock) {
      return MongooseBooking.findByIdAndUpdate(id, updateData, options).lean();
    }
    const db = readLocalDb();
    const idx = db.bookings.findIndex((b) => b._id.toString() === id.toString());
    if (idx === -1) return null;
    db.bookings[idx] = { ...db.bookings[idx], ...updateData };
    writeLocalDb(db);
    return db.bookings[idx];
  }
};

// REVIEW MODEL ADAPTER
export const ReviewModel = {
  async find(query = {}, populateUser = false) {
    if (!isLocalMock) {
      let q = MongooseReview.find(query).sort({ createdAt: -1 });
      if (populateUser) {
        q = q.populate('guestId', 'name email avatar');
      }
      const docs = await q.lean();
      return docs.map((d) => ({
        ...d,
        guest: populateUser && d.guestId && typeof d.guestId === 'object' ? d.guestId : undefined,
        guestId: d.guestId?._id ? d.guestId._id.toString() : d.guestId?.toString()
      }));
    }

    const db = readLocalDb();
    let results = db.reviews
      .filter((r) => matchesQuery(r, query))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (populateUser) {
      results = results.map((review) => ({
        ...review,
        guest: populateUserInDoc(review.guestId, db)
      }));
    }
    return results;
  },

  async findOne(query = {}) {
    if (!isLocalMock) return MongooseReview.findOne(query).lean();
    const db = readLocalDb();
    return db.reviews.find((r) => matchesQuery(r, query)) || null;
  },

  async create(reviewData) {
    let newReview;
    if (!isLocalMock) {
      const created = await MongooseReview.create(reviewData);
      newReview = toPlain(created);
    } else {
      const db = readLocalDb();
      newReview = {
        _id: generateId(),
        createdAt: new Date().toISOString(),
        ...reviewData
      };
      db.reviews.push(newReview);
      writeLocalDb(db);
    }

    await updateListingRating(reviewData.propertyId);
    return newReview;
  }
};

export async function updateListingRating(propertyId) {
  if (!isLocalMock) {
    const reviews = await MongooseReview.find({ propertyId }).lean();
    if (reviews.length === 0) return;
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await MongooseListing.findByIdAndUpdate(propertyId, {
      ratingAverage: Number(avg.toFixed(2)),
      reviewCount: reviews.length
    });
  } else {
    const db = readLocalDb();
    const reviews = db.reviews.filter((r) => r.propertyId.toString() === propertyId.toString());
    if (reviews.length === 0) return;
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const idx = db.listings.findIndex((l) => l._id.toString() === propertyId.toString());
    if (idx !== -1) {
      db.listings[idx].ratingAverage = Number(avg.toFixed(2));
      db.listings[idx].reviewCount = reviews.length;
      writeLocalDb(db);
    }
  }
}
