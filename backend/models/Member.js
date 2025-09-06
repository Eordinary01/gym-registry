const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  gymOwnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GymOwner',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Member name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    maxlength: [200, 'Address cannot exceed 200 characters']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['Male', 'Female', 'Other']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    default: Date.now
  },
  plan: {
    type: {
      type: String,
      required: [true, 'Plan type is required'],
      enum: ['monthly', 'quarterly', 'annual']
    },
    startDate: {
      type: Date,
      required: [true, 'Plan start date is required'],
      default: Date.now
    },
    expirationDate: {
      type: Date,
      required: [true, 'Plan expiration date is required']
    },
    amount: {
      type: Number,
      required: [true, 'Plan amount is required'],
      min: [0, 'Amount cannot be negative']
    }
  },
  physicalStats: {
    height: {
      type: Number,
      required: [true, 'Height is required'],
      min: [50, 'Height must be at least 50 cm'],
      max: [300, 'Height cannot exceed 300 cm']
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [20, 'Weight must be at least 20 kg'],
      max: [500, 'Weight cannot exceed 500 kg']
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'suspended'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Index for better query performance
memberSchema.index({ gymOwnerId: 1, email: 1 });
memberSchema.index({ gymOwnerId: 1, status: 1 });
memberSchema.index({ gymOwnerId: 1, 'plan.expirationDate': 1 });

module.exports = mongoose.model('Member', memberSchema);