import mongoose, { Document, Schema } from 'mongoose';

export interface IFounderMessage extends Document {
  newsletterTitle: string;
  edition: string;
  date: string;
  content: string;
  authorName: string;
  authorTitle: string;
  isPublished: boolean;
}

const FounderMessageSchema: Schema = new Schema({
  newsletterTitle: {
    type: String,
    required: true,
    trim: true
  },
  edition: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  authorName: {
    type: String,
    required: true,
    trim: true
  },
  authorTitle: {
    type: String,
    required: true,
    trim: true
  },
  isPublished: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model<IFounderMessage>('FounderMessage', FounderMessageSchema);
