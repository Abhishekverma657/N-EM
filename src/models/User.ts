import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'VENDOR';
  companyName?: string;
  pan?: string;
  gstin?: string;
  phone?: string;
  address?: string;
  bankAccount?: string;
  ifsc?: string;
  msmeNumber?: string;
  kycDocuments?: {
    docName: string;
    fileKey: string;
    fileUrl: string;
    uploadedAt: Date;
  }[];
  verificationStatus: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'BLACKLISTED';
  verificationNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'VENDOR'], default: 'VENDOR' },
    companyName: { type: String, trim: true },
    pan: { type: String, uppercase: true, trim: true },
    gstin: { type: String, uppercase: true, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    bankAccount: { type: String, trim: true },
    ifsc: { type: String, uppercase: true, trim: true },
    msmeNumber: { type: String, trim: true },
    kycDocuments: [
      {
        docName: { type: String, required: true },
        fileKey: { type: String, required: true },
        fileUrl: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'BLACKLISTED'],
      default: 'PENDING_VERIFICATION',
    },
    verificationNote: { type: String },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
