export interface DemoBid {
  _id: string;
  bidNumber: string;
  title: string;
  category: string;
  department: string;
  bidType: string;
  status:
    | 'DRAFT'
    | 'LIVE'
    | 'TECH_EVALUATION'
    | 'FIN_EVALUATION'
    | 'RA_LIVE'
    | 'AWARDED'
    | 'CANCELLED';
  estimatedValue: number;
  emdAmount: number;
  startDate: string;
  endDate: string;
  raEnabled: boolean;
  raMinDecrement: number;
  raAutoExtendMinutes: number;
  items: { name: string; unit: string; quantity: number; specs: string }[];
  consignees: { location: string; address: string; quantity: number; deliveryDays: number }[];
  requiredDocs: string[];
  termsAndConditions: string;
  corrigendums: { title: string; description: string; createdAt: string }[];
  queries: {
    _id: string;
    vendorName: string;
    question: string;
    reply?: string;
    createdAt: string;
  }[];
  awardedVendorName?: string;
  awardedAmount?: number;
}

export const DEMO_BIDS: DemoBid[] = [
  {
    _id: 'demo-bid-1',
    bidNumber: 'NIMS/2026/BID/001',
    title: 'Supply & Installation of 1.5 Tesla MRI System with Turnkey Site Preparation',
    category: 'Medical Equipment',
    department: 'Radiology & Imaging',
    bidType: 'BID_TO_RA',
    status: 'LIVE',
    estimatedValue: 65000000,
    emdAmount: 1300000,
    startDate: '2026-12-18T09:00:00.000Z',
    endDate: '2027-01-05T17:00:00.000Z',
    raEnabled: true,
    raMinDecrement: 50000,
    raAutoExtendMinutes: 15,
    items: [
      {
        name: '1.5 Tesla Superconducting MRI Scanner',
        unit: 'Unit',
        quantity: 1,
        specs: '70cm wide bore, >= 16 RF channels, silent scan suite, 5-year CMC included',
      },
    ],
    consignees: [
      {
        location: 'NIMS Super Speciality Block - Radiology',
        address: 'Jaipur-Delhi Highway (NH-11C), Dr. B.S. Tomar City, Jaipur - 303121',
        quantity: 1,
        deliveryDays: 60,
      },
    ],
    requiredDocs: ['PAN & GSTIN Certificate', 'OEM Authorization', 'AERB Compliance', 'EMD Receipt / MSME Exemption'],
    termsAndConditions:
      '5 years comprehensive warranty + 5 years CMC. 98% uptime guarantee required at NIMS Hospital Jaipur.',
    corrigendums: [
      {
        title: 'Corrigendum #1 - RF Coil Specification Clarified',
        description: 'Added 16-channel neurovascular coil as mandatory in standard package.',
        createdAt: '2026-12-20T10:00:00.000Z',
      },
    ],
    queries: [
      {
        _id: 'q1',
        vendorName: 'MedTech Solutions India Pvt Ltd',
        question: 'Is chiller unit included in turnkey scope or provided by NIMS?',
        reply: 'Chiller unit and RF shielding must be included in vendor turnkey scope.',
        createdAt: '2026-12-19T12:00:00.000Z',
      },
    ],
  },
  {
    _id: 'demo-bid-2',
    bidNumber: 'NIMS/2026/BID/002',
    title: 'Multi-Parameter ICU Patient Monitors (12-inch Touch) - 50 Units',
    category: 'Medical Equipment',
    department: 'Critical Care & ICU',
    bidType: 'NORMAL',
    status: 'LIVE',
    estimatedValue: 4500000,
    emdAmount: 90000,
    startDate: '2026-12-16T09:00:00.000Z',
    endDate: '2027-01-02T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 5000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Multipara Patient Monitor (ECG, SpO2, NIBP, Temp, EtCO2 ready)',
        unit: 'Nos',
        quantity: 50,
        specs: '12.1-inch capacitive touch, central nursing station HL7 compatible, 4-hr battery',
      },
    ],
    consignees: [
      {
        location: 'NIMS Central Medical Store',
        address: 'NH-11C, Jaipur - 303121',
        quantity: 50,
        deliveryDays: 21,
      },
    ],
    requiredDocs: ['PAN & GSTIN', 'CDSCO / ISO 13485 Certificate', 'Past 3-year Hospital Supply Orders'],
    termsAndConditions: 'Delivery within 21 days of PO. On-site biomedical training mandatory.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-3',
    bidNumber: 'NIMS/2026/BID/003',
    title: 'Annual Rate Contract for Sterile Surgical Consumables, Sutures & Gloves (BOQ)',
    category: 'Surgical Consumables',
    department: 'Central OT & Pharmacy',
    bidType: 'BOQ',
    status: 'LIVE',
    estimatedValue: 12000000,
    emdAmount: 240000,
    startDate: '2026-12-19T09:00:00.000Z',
    endDate: '2027-01-10T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 10000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Powder-Free Sterile Surgical Gloves (Sizes 6.5 - 8.0)',
        unit: 'Boxes',
        quantity: 2500,
        specs: 'CE / ISI marked, micro-textured palm, AQL 1.5',
      },
      {
        name: 'Absorbable Braided Polyglactin Sutures',
        unit: 'Boxes',
        quantity: 1200,
        specs: 'USP 2-0 / 3-0 with round body & reverse cutting needles',
      },
    ],
    consignees: [
      {
        location: 'NIMS Central OT Store',
        address: 'NH-11C, Jaipur - 303121',
        quantity: 3700,
        deliveryDays: 14,
      },
    ],
    requiredDocs: ['Drug License / Manufacturing License', 'GSTIN & PAN', 'Batch Test Reports'],
    termsAndConditions: 'Staggered monthly supply on call-off basis for 12 months.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-4',
    bidNumber: 'NIMS/2026/BID/004',
    title: 'Hospital Campus CCTV Surveillance & Access Control Upgrade',
    category: 'IT & Infrastructure',
    department: 'IT & Biomedical Engineering',
    bidType: 'BID_TO_RA',
    status: 'RA_LIVE',
    estimatedValue: 3200000,
    emdAmount: 64000,
    startDate: '2026-12-07T09:00:00.000Z',
    endDate: '2026-12-19T17:00:00.000Z',
    raEnabled: true,
    raMinDecrement: 5000,
    raAutoExtendMinutes: 15,
    items: [
      {
        name: '4MP IP Dome & Bullet PoE Cameras with NVR Storage',
        unit: 'Lot',
        quantity: 1,
        specs: '120 cameras + 3x 64ch NVR + 90-day retention storage',
      },
    ],
    consignees: [
      {
        location: 'NIMS IT Control Room',
        address: 'NH-11C, Jaipur - 303121',
        quantity: 1,
        deliveryDays: 30,
      },
    ],
    requiredDocs: ['PAN & GSTIN', 'OEM MAF', 'Similar Campus Project Completion Certificate'],
    termsAndConditions: '3 years on-site support.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-5',
    bidNumber: 'NIMS/2026/BID/005',
    title: 'Automated Hematology Analyzer (5-Part Differential) - 4 Units',
    category: 'Pharmaceuticals & Lab',
    department: 'Central Pathology Lab',
    bidType: 'NORMAL',
    status: 'AWARDED',
    estimatedValue: 2800000,
    emdAmount: 56000,
    startDate: '2026-11-20T09:00:00.000Z',
    endDate: '2026-12-10T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 5000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: '5-Part Differential Hematology Analyzer',
        unit: 'Units',
        quantity: 4,
        specs: '>= 60 samples/hour throughput, LIS integration',
      },
    ],
    consignees: [
      {
        location: 'NIMS Central Lab',
        address: 'NH-11C, Jaipur - 303121',
        quantity: 4,
        deliveryDays: 15,
      },
    ],
    requiredDocs: ['PAN & GSTIN', 'ISO 13485', 'OEM Authorization'],
    termsAndConditions: 'Awarded to L1 verified bidder.',
    corrigendums: [],
    queries: [],
    awardedVendorName: 'Apex Diagnostics & Instruments Pvt Ltd',
    awardedAmount: 2480000,
  },
  {
    _id: 'demo-bid-6',
    bidNumber: 'NIMS/2026/BID/006',
    title: 'Modular Operation Theatre HVAC & Laminar Airflow System (4 OTs)',
    category: 'MEP, HVAC & Electrical Works',
    department: 'Surgical & OT Complex',
    bidType: 'BID_TO_RA',
    status: 'LIVE',
    estimatedValue: 18500000,
    emdAmount: 370000,
    startDate: '2026-12-22T09:00:00.000Z',
    endDate: '2027-01-15T17:00:00.000Z',
    raEnabled: true,
    raMinDecrement: 50000,
    raAutoExtendMinutes: 15,
    items: [
      {
        name: 'NABH-Compliant HEPA Laminar Airflow & AHU Package (Per Sq.Ft)',
        unit: 'Sq.Ft',
        quantity: 4800,
        specs: 'ISO Class-5 / Class-100 laminar plenum, 0.3 micron HEPA filters, BMS integration',
      },
    ],
    consignees: [
      {
        location: 'NIMS Surgical Block - 2nd Floor',
        address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
        quantity: 4800,
        deliveryDays: 60,
      },
    ],
    requiredDocs: ['PAN & GSTIN', 'MEP / HVAC Class-A License', 'Hospital OT Completion Certificate'],
    termsAndConditions: '24 months DLP + 3 years CMC. Turnkey testing & particle count validation included.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-7',
    bidNumber: 'NIMS/2026/BID/007',
    title: 'Supply & Installation of Motorized 5-Function ICU Hospital Beds - 120 Units',
    category: 'Furniture & Hospital Fixtures',
    department: 'Critical Care & Trauma Ward',
    bidType: 'NORMAL',
    status: 'LIVE',
    estimatedValue: 9600000,
    emdAmount: 192000,
    startDate: '2026-12-22T09:00:00.000Z',
    endDate: '2027-01-20T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 10000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Motorized 5-Function ICU Bed with Medical Mattress & IV Pole',
        unit: 'Nos',
        quantity: 120,
        specs: 'Linear actuator motors (CE/UL), ABS split safety rails, CPR quick release, battery backup',
      },
    ],
    consignees: [
      {
        location: 'NIMS Central Biomedical Store',
        address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
        quantity: 120,
        deliveryDays: 30,
      },
    ],
    requiredDocs: ['PAN & GSTIN', 'ISO 13485 / CE Certificate', 'OEM Authorization (MAF)'],
    termsAndConditions: '36 months comprehensive onsite warranty. Delivery & ward installation at NIMS Jaipur.',
    corrigendums: [],
    queries: [],
  },
];
