
export enum PaymentStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  OVERDUE = 'OVERDUE'
}

export interface Tenant {
  id: string;
  roomNumber: string;
  companyName: string;
  area: number; // in square meters
  contactName: string;
  phoneNumber: string;
  contractStart: string; // ISO date string
  contractEnd: string;   // ISO date string
  unitPrice: number;     // 物业单价 (元/m²/月)
  monthlyFee: number;    // 自动计算的月物业费总额
  memo: string;          // 重大事件备忘录
}

export interface PropertyFeeRecord {
  id: string;
  tenantId: string;
  month: string; // e.g., '2023-10'
  amount: number;
  status: PaymentStatus;
  paymentDate?: string;
}

export interface UtilityRecord {
  id: string;
  tenantId: string;
  meterName: string; // 新增：电表/水表名称或编号
  month: string;
  type: 'ELECTRICITY' | 'WATER';
  baseReading: number; 
  currentReading: number;
  rate: number;
  totalCost: number;
  status: PaymentStatus;
}

export interface ACConsumptionRecord {
  id: string;
  tenantId: string;
  month: string;
  coolingUnits: number; 
  settlementRate: number;
  totalCost: number;
  status: PaymentStatus;
}

export interface DashboardStats {
  totalCollectionRate: number;
  totalTenants: number;
  totalRevenue: number;
  pendingFees: number;
}
