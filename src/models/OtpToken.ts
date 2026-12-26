import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOtpToken extends Document {
  phone: string;
  userId: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

const OtpTokenSchema = new Schema<IOtpToken>(
  {
    phone: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

OtpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

if (process.env.NODE_ENV !== 'production' && mongoose.models.OtpToken) {
  delete mongoose.models.OtpToken;
}

const OtpToken: Model<IOtpToken> =
  mongoose.models.OtpToken || mongoose.model<IOtpToken>('OtpToken', OtpTokenSchema);

export default OtpToken;
