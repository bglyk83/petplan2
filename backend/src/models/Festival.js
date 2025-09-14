const mongoose = require('mongoose');

const festivalSchema = new mongoose.Schema({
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
  endDate: {
    type: Date,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  region: {
    type: String,
    required: true
  },
  images: [{
    url: String,
    alt: String
  }],
  tags: [String],
  isActive: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

// 인덱스 설정
festivalSchema.index({ startDate: 1, endDate: 1 });
festivalSchema.index({ region: 1 });
festivalSchema.index({ isActive: 1 });

module.exports = mongoose.model('Festival', festivalSchema);
