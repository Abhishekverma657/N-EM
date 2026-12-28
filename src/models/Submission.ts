import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISubmission extends Document {
  bidId: string;
  bidNumber: string;
  vendorId: string;
  vendorName: string;
  vendorCompany: string;
  vendorVerificationAtSubmit: 'PENDING_VERIFICATION' | 'VERIFIED';
  technicalCompliance: {
    itemName: string;
    complied: boolean;
    remarks: string;
  }[];
  documents: {
    docName: string;
    fileReference: string;
  }[];
  workPortfolioSummary?: string;
  offeredBrandModel?: string;
  countryOfOrigin?: string;
  localContentPercent?: number;
  deliveryDays?: number;
  warrantyMonths?: number;
  bidValidityDays?: number;
  emdPaymentMode?: string;
  emdReferenceNo?: string;
  msmeExemptionClaimed?: boolean;
  technicalProposalSummary?: string;
  commercialRemarks?: string;
  hsnSacCode?: string;
  discountPercent?: number;
  freightCharges?: number;
  portfolioLinks?: {
    title: string;
    url: string;
  }[];
  extraAttachments?: {
    title: string;
    fileUrl: string;
    fileName: string;
    isImage: boolean;
  }[];
  itemQuotes?: {
    itemName: string;
    unit: string;
    quantity: number;
    unitRate: number;
    lineTotal: number;
  }[];
  financialAmount: number;
  taxPercent: number;
  totalAmount: number;
  status:
    | 'SUBMITTED_PROVISIONAL'
    | 'SUBMITTED'
    | 'TECH_QUALIFIED'
    | 'SHORTLISTED'
    | 'TECH_DISQUALIFIED'
    | 'NOT_FIT'
    | 'AWARDED';
  disqualificationReason?: string;
  shortlistedRank?: number;
  shortlistedAt?: Date;
  onTableNotes?: string;
  raCurrentAmount?: number;
  raHistory: {
    amount: number;
    timestamp: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    bidId: { type: String, required: true, index: true },
    bidNumber: { type: String, required: true },
    vendorId: { type: String, required: true, index: true },
    vendorName: { type: String, required: true },
    vendorCompany: { type: String, required: true },
    vendorVerificationAtSubmit: {
      type: String,
      enum: ['PENDING_VERIFICATION', 'VERIFIED'],
      default: 'PENDING_VERIFICATION',
    },
    technicalCompliance: [
      {
        itemName: String,
        complied: Boolean,
        remarks: String,
      },
    ],
    documents: [
      {
        docName: String,
        fileReference: String,
      },
    ],
    workPortfolioSummary: { type: String, default: '' },
    offeredBrandModel: { type: String, default: '' },
    countryOfOrigin: { type: String, default: 'India' },
    localContentPercent: { type: Number, default: 50 },
    deliveryDays: { type: Number, default: 30 },
    warrantyMonths: { type: Number, default: 12 },
    bidValidityDays: { type: Number, default: 90 },
    emdPaymentMode: { type: String, default: 'ONLINE_NEFT_RTGS' },
    emdReferenceNo: { type: String, default: '' },
    msmeExemptionClaimed: { type: Boolean, default: false },
    technicalProposalSummary: { type: String, default: '' },
    commercialRemarks: { type: String, default: '' },
    hsnSacCode: { type: String, default: '' },
    discountPercent: { type: Number, default: 0 },
    freightCharges: { type: Number, default: 0 },
    portfolioLinks: [
      {
        title: String,
        url: String,
      },
    ],
    extraAttachments: [
      {
        title: String,
        fileUrl: String,
        fileName: String,
        isImage: Boolean,
      },
    ],
    itemQuotes: [
      {
        itemName: String,
        unit: String,
        quantity: Number,
        unitRate: Number,
        lineTotal: Number,
      },
    ],
    financialAmount: { type: Number, required: true, min: 1 },
    taxPercent: { type: Number, default: 18 },
    totalAmount: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: [
        'SUBMITTED_PROVISIONAL',
        'SUBMITTED',
        'TECH_QUALIFIED',
        'SHORTLISTED',
        'TECH_DISQUALIFIED',
        'NOT_FIT',
        'AWARDED',
      ],
      default: 'SUBMITTED_PROVISIONAL',
    },
    disqualificationReason: String,
    shortlistedRank: Number,
    shortlistedAt: Date,
    onTableNotes: String,
    raCurrentAmount: Number,
    raHistory: [
      {
        amount: Number,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

SubmissionSchema.index({ bidId: 1, vendorId: 1 }, { unique: true });

if (process.env.NODE_ENV !== 'production' && mongoose.models.Submission) {
  delete mongoose.models.Submission;
}

const Submission: Model<ISubmission> =
  mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);
export default Submission;
