import mongoose from 'mongoose';

// User Schema
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['guest', 'host'],
    default: 'guest'
  },
  isHost: {
    type: Boolean,
    default: false
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

UserSchema.index({ isHost: 1 });

// Location Sub-Schema
const LocationSchema = new mongoose.Schema(
  {
    city: { type: String, required: [true, 'City is required'], trim: true },
    state: { type: String, trim: true, default: '' },
    country: { type: String, required: [true, 'Country is required'], trim: true },
    address: { type: String, trim: true, default: '' },
    latitude: { type: Number, required: true, min: -90, max: 90, default: 0 },
    longitude: { type: Number, required: true, min: -180, max: 180, default: 0 }
  },
  { _id: false }
);

// Property (Listing) Schema
const PropertySchema = new mongoose.Schema({
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [120, 'Title cannot exceed 120 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters'],
    maxlength: [3000, 'Description cannot exceed 3000 characters']
  },
  propertyType: {
    type: String,
    enum: ['Entire Home', 'Private Room', 'Villa', 'Apartment', 'Cabin', 'Hotel Room'],
    required: [true, 'Property type is required'],
    default: 'Entire Home'
  },
  category: {
    type: String,
    trim: true,
    default: 'Entire Homes'
  },
  location: {
    type: LocationSchema,
    required: true
  },
  pricePerNight: {
    type: Number,
    required: [true, 'Price per night is required'],
    min: [1, 'Price per night must be at least $1']
  },
  cleaningFee: {
    type: Number,
    default: 0,
    min: [0, 'Cleaning fee cannot be negative']
  },
  maxGuests: {
    type: Number,
    required: [true, 'Maximum guests is required'],
    min: [1, 'Must accommodate at least 1 guest'],
    max: [30, 'Cannot exceed 30 guests']
  },
  bedrooms: {
    type: Number,
    required: true,
    min: [0, 'Bedrooms cannot be negative'],
    max: [20, 'Cannot exceed 20 bedrooms']
  },
  beds: {
    type: Number,
    required: true,
    min: [1, 'Must have at least 1 bed'],
    max: [40, 'Cannot exceed 40 beds']
  },
  bathrooms: {
    type: Number,
    required: true,
    min: [0.5, 'Must have at least 0.5 bathroom'],
    max: [20, 'Cannot exceed 20 bathrooms']
  },
  amenities: {
    type: [String],
    default: []
  },
  images: {
    type: [String],
    default: []
  },
  isActive: {
    type: Boolean,
    default: true
  },
  ratingAverage: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for fast location, price, type, capacity, and host queries
PropertySchema.index({ 'location.city': 1, 'location.state': 1, 'location.country': 1 });
PropertySchema.index({ isActive: 1, pricePerNight: 1 });
PropertySchema.index({ propertyType: 1, isActive: 1 });
PropertySchema.index({ maxGuests: 1, bedrooms: 1, beds: 1 });
PropertySchema.index({ hostId: 1, createdAt: -1 });
PropertySchema.index({ ratingAverage: -1, createdAt: -1 });

// Booking Schema
const BookingSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Property is required']
  },
  guestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Guest is required']
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  checkInDate: {
    type: Date,
    required: [true, 'Check-in date is required']
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Check-out date is required'],
    validate: {
      validator: function (value) {
        return !this.checkInDate || value > this.checkInDate;
      },
      message: 'Check-out date must be after check-in date'
    }
  },
  numGuests: {
    type: Number,
    required: [true, 'Guest count is required'],
    min: [1, 'At least 1 guest is required']
  },
  nightsCount: {
    type: Number,
    required: true,
    min: [1, 'Stay must be at least 1 night']
  },
  pricePerNightSnapshot: {
    type: Number,
    required: true,
    min: 0
  },
  cleaningFee: {
    type: Number,
    default: 0,
    min: 0
  },
  serviceFee: {
    type: Number,
    default: 0,
    min: 0
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'confirmed'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'paid'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for double-booking checks and date-range availability queries
BookingSchema.index({ propertyId: 1, status: 1, checkInDate: 1, checkOutDate: 1 });
BookingSchema.index({ guestId: 1, checkInDate: -1 });
BookingSchema.index({ hostId: 1, checkInDate: -1 });

// Review Schema
const ReviewSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Property is required']
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking is required']
  },
  guestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Guest is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be between 1 and 5'],
    max: [5, 'Rating must be between 1 and 5']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    minlength: [3, 'Comment must be at least 3 characters'],
    maxlength: [1500, 'Comment cannot exceed 1500 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

ReviewSchema.index({ propertyId: 1, createdAt: -1 });
ReviewSchema.index({ bookingId: 1 }, { unique: true });

export const MongooseUser = mongoose.model('User', UserSchema);
export const MongooseListing = mongoose.model('Listing', PropertySchema);
export const MongooseBooking = mongoose.model('Booking', BookingSchema);
export const MongooseReview = mongoose.model('Review', ReviewSchema);
