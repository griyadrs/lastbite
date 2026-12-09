export interface PlatformConfig {
  commissionRate: number; // Default 0.12 (12% asumsi BMC)
  premiumMonthlyFee: number; // Default Rp99.000/bulan
  variableTransactionCostRate: number; // Default 0.025 (2.5% GMV)
  allowCashAtPickup: boolean;
  demoPilotCity: string;
  bepMerchantAssumption: number;
  fixedMonthlyCostAssumption: number;
}

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  commissionRate: 0.12,
  premiumMonthlyFee: 99000,
  variableTransactionCostRate: 0.025,
  allowCashAtPickup: true,
  demoPilotCity: 'Kota Denpasar, Bali',
  bepMerchantAssumption: 39,
  fixedMonthlyCostAssumption: 7500000,
};

export const DENPASAR_AREAS = [
  'Renon',
  'Panjer',
  'Teuku Umar',
  'Sanur',
  'Sesetan',
  'Gatot Subroto',
] as const;

export const DENPASAR_REFERENCE_POINTS = [
  { id: 'renon', label: 'Lapangan Puputan Renon (Pusat)', lat: -8.6705, lng: 115.2339 },
  { id: 'panjer', label: 'Kawasan Kampus Panjer / Tukad Badung', lat: -8.6852, lng: 115.2284 },
  { id: 'teuku_umar', label: 'Koridor Jl. Teuku Umar', lat: -8.6744, lng: 115.2063 },
  { id: 'sanur', label: 'Kawasan Sanur Bypass', lat: -8.6915, lng: 115.2625 },
];
