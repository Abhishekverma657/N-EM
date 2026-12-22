import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuditLog extends Document {
  action: string;
  actorId: string;
  actorName: string;
  actorRole: 'ADMIN' | 'VENDOR' | 'SYSTEM';
  targetType: 'BID' | 'SUBMISSION' | 'USER' | 'RA';
  targetId: string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true },
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, enum: ['ADMIN', 'VENDOR', 'SYSTEM'], required: true },
    targetType: { type: String, enum: ['BID', 'SUBMISSION', 'USER', 'RA'], required: true },
    targetId: { type: String, required: true },
    details: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
export default AuditLog;
