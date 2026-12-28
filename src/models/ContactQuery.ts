import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IContactQuery extends Document {
  ticketNumber: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  category: string;
  bidNumber?: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  adminReply?: string;
  repliedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactQuerySchema = new Schema<IContactQuery>(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    companyName: { type: String, default: '', trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    category: { type: String, default: 'General Inquiry' },
    bidNumber: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'],
      default: 'OPEN',
    },
    adminReply: { type: String, default: '' },
    repliedAt: Date,
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== 'production' && mongoose.models.ContactQuery) {
  delete mongoose.models.ContactQuery;
}

const ContactQuery: Model<IContactQuery> =
  mongoose.models.ContactQuery ||
  mongoose.model<IContactQuery>('ContactQuery', ContactQuerySchema);

export default ContactQuery;
