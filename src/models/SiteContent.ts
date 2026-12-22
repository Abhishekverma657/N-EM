import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISliderItem {
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ICompletedProject {
  title: string;
  category: string;
  department: string;
  vendorName: string;
  value: number;
  completedDate: string;
  imageUrl?: string;
}

export interface ISiteContent extends Document {
  key: string;
  slides: ISliderItem[];
  completedProjects: ICompletedProject[];
  updatedAt: Date;
}

const SiteContentSchema = new Schema<ISiteContent>(
  {
    key: { type: String, required: true, unique: true, default: 'homepage' },
    slides: [
      {
        badge: { type: String, default: 'NIMS e-Marketplace (NeM)' },
        title: { type: String, required: true },
        subtitle: { type: String, default: '' },
        imageUrl: { type: String, default: '/images/nims-hero-campus.svg' },
        ctaLabel: { type: String, default: 'Browse Live Tenders' },
        ctaHref: { type: String, default: '/bids' },
      },
    ],
    completedProjects: [
      {
        title: { type: String, required: true },
        category: { type: String, default: 'Medical Equipment' },
        department: { type: String, default: 'NIMS Hospital' },
        vendorName: { type: String, required: true },
        value: { type: Number, default: 0 },
        completedDate: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

const SiteContent: Model<ISiteContent> =
  mongoose.models.SiteContent || mongoose.model<ISiteContent>('SiteContent', SiteContentSchema);
export default SiteContent;
