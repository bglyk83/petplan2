const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  startDate: {
    type: Date,
    required: true
  },
  days: [{
    dayNumber: { type: Number, required: true },
    date: { type: Date, required: true },
    places: [{
      placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place' },
      order: Number,
      visitTime: String,
      notes: String
    }]
  }],
  region: {
    type: String,
    required: true
  },
  tags: [String],
  thumbnail: String,
  isPublic: { type: Boolean, default: false },
  shareCode: String,
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  viewCount: { type: Number, default: 0 },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// 인덱스 설정
routeSchema.index({ author: 1 });
routeSchema.index({ isPublic: 1, viewCount: -1 });
routeSchema.index({ shareCode: 1 });

module.exports = mongoose.model('Route', routeSchema);
