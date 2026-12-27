import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBidItem {
  name: string;
  unit: string;
  quantity: number;
  specs: string;
}

export interface IConsignee {
  location: string;
  address: string;
  quantity: number;
  deliveryDays: number;
}

export interface ICorrigendum {
  title: string;
  description: string;
  previousEndDate?: Date;
  newEndDate?: Date;
  createdAt: Date;
}

export interface IQuery {
  _id?: string;
  vendorId: string;
  vendorName: string;
  question: string;
  reply?: string;
  repliedAt?: Date;
  createdAt: Date;
}

export interface IBid extends Document {
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  evaluationMethod: 'L1' | 'ITEM_L1' | 'QCBS' | 'RATE_CONTRACT';
  techWeightage?: number;
  finWeightage?: number;
  minTurnoverLakhs?: number;
  minExperienceYears?: number;
  bidValidityDays?: number;
  warrantyMonths?: number;
  paymentTerms?: string;
  allowMsmeExemption?: boolean;
  status:
    | 'DRAFT'
    | 'LIVE'
    | 'TECH_EVALUATION'
    | 'FIN_EVALUATION'
    | 'RA_LIVE'
    | 'AWARDED'
    | 'CANCELLED';
  estimatedValue: number;
  reservePrice?: number;
  emdAmount: number;
  startDate: Date;
  endDate: Date;
  raEnabled: boolean;
  raStartDate?: Date;
  raEndDate?: Date;
  raMinDecrement: number;
  raAutoExtendMinutes: number;
  items: IBidItem[];
  consignees: IConsignee[];
  requiredDocs: string[];
  tenderDocumentUrl?: string;
  tenderImages?: string[];
  customFields?: {
    label: string;
    fieldType: 'text' | 'number' | 'yes_no';
    required: boolean;
  }[];
  termsAndConditions: string;
  corrigendums: ICorrigendum[];
  queries: IQuery[];
  awardedSubmissionId?: string;
  awardedVendorId?: string;
  awardedVendorName?: string;
  awardedAmount?: number;
  awardedAt?: Date;
  cancellationReason?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const BidSchema = new Schema<IBid>(
  {
    bidNumber: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    bidType: {
      type: String,
      default: 'NORMAL',
      trim: true,
    },
    evaluationMethod: {
      type: String,
      enum: ['L1', 'ITEM_L1', 'QCBS', 'RATE_CONTRACT'],
      default: 'L1',
    },
    techWeightage: { type: Number, default: 70 },
    finWeightage: { type: Number, default: 30 },
    minTurnoverLakhs: { type: Number, default: 0 },
    minExperienceYears: { type: Number, default: 0 },
    bidValidityDays: { type: Number, default: 90 },
    warrantyMonths: { type: Number, default: 12 },
    paymentTerms: {
      type: String,
      default: '100% within 30 days after successful delivery, installation & inspection.',
    },
    allowMsmeExemption: { type: Boolean, default: true },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'LIVE',
        'TECH_EVALUATION',
        'FIN_EVALUATION',
        'RA_LIVE',
        'AWARDED',
        'CANCELLED',
      ],
      default: 'LIVE',
    },
    estimatedValue: { type: Number, default: 0 },
    reservePrice: { type: Number, default: 0 },
    emdAmount: { type: Number, default: 0 },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },
    raEnabled: { type: Boolean, default: false },
    raStartDate: { type: Date },
    raEndDate: { type: Date },
    raMinDecrement: { type: Number, default: 500 },
    raAutoExtendMinutes: { type: Number, default: 15 },
    items: [
      {
        name: { type: String, required: true },
        unit: { type: String, default: 'Nos' },
        quantity: { type: Number, required: true, min: 1 },
        specs: { type: String, default: '' },
      },
    ],
    consignees: [
      {
        location: { type: String, required: true },
        address: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        deliveryDays: { type: Number, default: 30 },
      },
    ],
    requiredDocs: [{ type: String }],
    tenderDocumentUrl: { type: String },
    tenderImages: [{ type: String }],
    customFields: [
      {
        label: { type: String, required: true },
        fieldType: { type: String, enum: ['text', 'number', 'yes_no'], default: 'text' },
        required: { type: Boolean, default: true },
      },
    ],
    termsAndConditions: {
      type: String,
      default:
        'Standard NIMS Hospital Jaipur Procurement Terms & Conditions apply. Delivery at NH-11C Campus.',
    },
    corrigendums: [
      {
        title: String,
        description: String,
        previousEndDate: Date,
        newEndDate: Date,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    queries: [
      {
        vendorId: String,
        vendorName: String,
        question: String,
        reply: String,
        repliedAt: Date,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    awardedSubmissionId: String,
    awardedVendorId: String,
    awardedVendorName: String,
    awardedAmount: Number,
    awardedAt: Date,
    cancellationReason: String,
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

const existingBidModel = mongoose.models.Bid as Model<IBid> | undefined;
if (existingBidModel && !existingBidModel.schema.path('tenderImages')) {
  delete mongoose.models.Bid;
}
const Bid: Model<IBid> = mongoose.models.Bid || mongoose.model<IBid>('Bid', BidSchema);
export default Bid;
