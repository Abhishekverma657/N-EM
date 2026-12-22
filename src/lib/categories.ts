export const NIMS_CATEGORIES = [
  'Medical Equipment',
  'Civil & Building Construction',
  'MEP, HVAC & Electrical Works',
  'Surgical Consumables',
  'Pharmaceuticals & Lab',
  'IT & Infrastructure',
  'Hospital Services',
  'Biomedical Waste & Laundry',
  'Catering & Dietary Services',
  'Furniture & Hospital Fixtures',
] as const;

export const NIMS_UNITS = [
  'Nos',
  'Units',
  'Sets',
  'Sq. Ft.',
  'Sq. Mtr.',
  'Running Ft.',
  'Running Mtr.',
  'Cubic Mtr. (Cum)',
  'Lot',
  'Pairs',
  'Boxes',
  'Packs',
  'Kg',
  'Metric Ton',
  'Litre',
  'Hours',
  'Days',
  'Months',
  'Years',
  'Per Bed / Month',
  'Per Test / Sample',
] as const;

export const EVALUATION_METHODS = [
  { value: 'L1', label: 'L1 (Lowest Total Price)' },
  { value: 'ITEM_L1', label: 'Item-wise L1' },
  { value: 'QCBS', label: 'QCBS (Quality & Cost Based)' },
  { value: 'RATE_CONTRACT', label: 'Annual Rate Contract' },
] as const;

export const GEM_BID_TYPES = [
  { key: 'PRODUCT', label: 'Product Bid/RAs', desc: 'Medical devices, equipment & goods' },
  { key: 'SERVICE', label: 'Service Bid/RAs', desc: 'Hospital services, AMC, housekeeping' },
  { key: 'BID_TO_RA', label: 'Bid To RAs', desc: '2-Envelope Bid followed by Live RA' },
  { key: 'CUSTOM', label: 'Product Custom Bid/RAs', desc: 'Custom specs / non-catalog items' },
  { key: 'BOQ', label: 'BOQ Bids', desc: 'Bill of Quantities / Construction Sq.Ft.' },
  { key: 'RATE_CONTRACT', label: 'Rate Contract Bids', desc: 'Fixed unit rates for 12 months' },
  { key: 'GLOBAL_TENDER', label: 'Global Tender', desc: 'International / Global procurement' },
  { key: 'LIMITED_TENDER', label: 'Limited Tender', desc: 'Invited / empaneled vendors only' },
  { key: 'SINGLE_TENDER', label: 'Single Tender', desc: 'Proprietary / OEM single source' },
] as const;
