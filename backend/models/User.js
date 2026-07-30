const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    targetRole: {
      type: String,
      default: 'Full Stack Engineer',
    },
    experienceYears: {
      type: Number,
      default: 2,
    },
    streakDays: {
      type: Number,
      default: 1,
    },
    lastLoginDate: {
      type: Date,
      default: Date.now,
    },
    achievements: [
      {
        id: String,
        title: String,
        description: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    badges: [
      {
        name: String,
        icon: String,
        category: String,
      },
    ],
    settings: {
      darkMode: { type: Boolean, default: true },
      voiceEnabled: { type: Boolean, default: true },
      defaultLanguage: { type: String, default: 'English' },
      autoSave: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
