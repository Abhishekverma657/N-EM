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
  tenderImages?: string[];
  warrantyMonths?: number;
  bidValidityDays?: number;
  paymentTerms?: string;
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
    bidNumber: 'NIMS/2026/WO/101',
    title: 'Modular Operation Theatre Anti-Static Epoxy Flooring & Cleanroom Wall Cladding (4,500 Sq. Ft.)',
    category: 'Civil & Building Construction',
    department: 'NIMS Super Speciality Hospital - OT Complex',
    bidType: 'BOQ',
    status: 'LIVE',
    estimatedValue: 1800000,
    emdAmount: 36000,
    startDate: '2026-12-28T09:00:00.000Z',
    endDate: '2027-01-20T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 5000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Conductive Anti-Static Seamless Epoxy Flooring (3mm) & SS Wall Cladding',
        unit: 'Per Sq. Ft.',
        quantity: 4500,
        specs: '3mm conductive seamless epoxy with copper earthing grid, antibacterial ISO Class 5 cleanroom finish',
      },
    ],
    consignees: [
      {
        location: 'NIMS Super Speciality OT Block (3rd Floor)',
        address: 'Jaipur-Delhi Highway (NH-11C), Shobha Nagar, Jaipur - 303121',
        quantity: 4500,
        deliveryDays: 35,
      },
    ],
    requiredDocs: ['PAN Card', 'GST Certificate', 'Aadhaar Card'],
    tenderImages: ['/images/cat-civil-construction.png', '/images/nims-hero-infra.jpg'],
    warrantyMonths: 36,
    bidValidityDays: 90,
    paymentTerms: '40% on material delivery at site, 50% on handover, 10% after 90-day defect liability inspection.',
    termsAndConditions:
      'All quoted rates must be ALL-INCLUSIVE (GST, labor, material, scaffolding & site cleanup). 36 months Defect Liability Period (DLP) mandatory.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-2',
    bidNumber: 'NIMS/2026/WO/102',
    title: 'Annual Rate Contract for Sterile Powder-Free Surgical Gloves & N95 Masks (Per 100 Pieces)',
    category: 'Surgical Consumables',
    department: 'NIMS Central Pharmacy & CSSD Store',
    bidType: 'RATE_CONTRACT',
    status: 'LIVE',
    estimatedValue: 1250000,
    emdAmount: 25000,
    startDate: '2026-12-28T09:00:00.000Z',
    endDate: '2027-01-22T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 2000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Sterile Powder-Free Surgical Gloves & 5-Layer N95 Respirator Pack (100 Pcs/Unit)',
        unit: 'Per 100 Pieces',
        quantity: 2500,
        specs: 'CE/ISO 13485 certified, sterile individual peel-pack, minimum 24-month shelf life from delivery',
      },
    ],
    consignees: [
      {
        location: 'NIMS Central Medical Store',
        address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
        quantity: 2500,
        deliveryDays: 10,
      },
    ],
    requiredDocs: ['PAN Card', 'GST Certificate', 'ISO 13485 / CDSCO License'],
    tenderImages: ['/images/cat-hospital-services.png', '/images/Building a Healthcare Future.png'],
    warrantyMonths: 24,
    bidValidityDays: 90,
    paymentTerms: '100% within 30 days of batch delivery & CSSD quality check.',
    termsAndConditions:
      'Quote per 100 pieces inclusive of GST, packaging & FOR delivery at NIMS Hospital Jaipur. Staggered monthly supply against PO.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-3',
    bidNumber: 'NIMS/2026/WO/103',
    title: 'Supply & Installation of 12-Channel ICU Multipara Patient Monitors (25 Pieces)',
    category: 'Medical Equipment',
    department: 'Critical Care & Trauma ICU',
    bidType: 'PRODUCT',
    status: 'LIVE',
    estimatedValue: 3750000,
    emdAmount: 75000,
    startDate: '2026-12-28T09:00:00.000Z',
    endDate: '2027-01-25T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 10000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: '15-inch Touchscreen ICU Multipara Monitor (ECG, SpO2, NIBP, IBP, EtCO2)',
        unit: 'Per Piece (1 Pc)',
        quantity: 25,
        specs: 'US-FDA / European CE approved, HL7 central station connectivity, 2-hour battery backup, trolley mount',
      },
    ],
    consignees: [
      {
        location: 'NIMS Trauma & Medical ICU',
        address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
        quantity: 25,
        deliveryDays: 21,
      },
    ],
    requiredDocs: ['PAN Card', 'GST Certificate', 'OEM Authorization Certificate'],
    tenderImages: ['/images/cat-pharma-lab.png', '/images/Transparent Healthcare E-Marketplace Bidding.png'],
    warrantyMonths: 36,
    bidValidityDays: 120,
    paymentTerms: '80% on delivery & installation, 20% after 30 days clinical commissioning sign-off.',
    termsAndConditions:
      'Rate per piece must include GST, standard accessories, installation, biomedical calibration & 36 months onsite comprehensive warranty.',
    corrigendums: [],
    queries: [],
  },
  {
    _id: 'demo-bid-4',
    bidNumber: 'NIMS/2026/WO/104',
    title: 'Centralized Hospital HVAC Chiller Plant Overhaul & Annual Comprehensive AMC (Lump Sum)',
    category: 'MEP, HVAC & Electrical Works',
    department: 'Engineering & Biomedical Utilities',
    bidType: 'SERVICE',
    status: 'LIVE',
    estimatedValue: 950000,
    emdAmount: 19000,
    startDate: '2026-12-28T09:00:00.000Z',
    endDate: '2027-01-28T17:00:00.000Z',
    raEnabled: false,
    raMinDecrement: 5000,
    raAutoExtendMinutes: 10,
    items: [
      {
        name: 'Complete Chiller Descaling, AHU Filter Replacement & 12-Month Comprehensive AMC',
        unit: 'Lump Sum',
        quantity: 1,
        specs: '2 x 350 TR Screw Chillers, 18 AHUs, HEPA validation for OT blocks, 24x7 emergency breakdown support',
      },
    ],
    consignees: [
      {
        location: 'NIMS Main Hospital Plant Room',
        address: 'Jaipur-Delhi Highway (NH-11C), Jaipur - 303121',
        quantity: 1,
        deliveryDays: 15,
      },
    ],
    requiredDocs: ['PAN Card', 'GST Certificate', 'Electrical / HVAC Contractor License'],
    tenderImages: ['/images/cat-mep-electrical.png'],
    warrantyMonths: 12,
    bidValidityDays: 90,
    paymentTerms: 'Quarterly equal installments after preventive maintenance log verification.',
    termsAndConditions:
      'Lump sum all-inclusive quote (GST, spares, consumables & 24x7 technician support). 4-hour SLA for critical OT/ICU cooling.',
    corrigendums: [],
    queries: [],
  },
];
