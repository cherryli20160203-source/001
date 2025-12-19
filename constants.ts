
import { Tenant, PropertyFeeRecord, UtilityRecord, PaymentStatus, ACConsumptionRecord } from './types';

export const TENANTS: Tenant[] = [
  { 
    id: '1', 
    roomNumber: '1001', 
    companyName: '泰克诺瓦科技', 
    area: 250, 
    contactName: '张经理', 
    phoneNumber: '138-0000-1111',
    contractStart: '2023-01-01',
    contractEnd: '2025-12-31',
    unitPrice: 20,
    monthlyFee: 5000,
    memo: '2023-05 进行了内部装修，已补缴押金。'
  },
  { 
    id: '2', 
    roomNumber: '1002', 
    companyName: '环球物流有限公司', 
    area: 180, 
    contactName: '李总', 
    phoneNumber: '139-1111-2222',
    contractStart: '2022-06-01',
    contractEnd: '2024-05-31',
    unitPrice: 20,
    monthlyFee: 3600,
    memo: '近期有扩租意向，需关注。'
  },
  { 
    id: '3', 
    roomNumber: '1105', 
    companyName: '创意智造工作室', 
    area: 120, 
    contactName: '王芳', 
    phoneNumber: '137-2222-3333',
    contractStart: '2023-03-01',
    contractEnd: '2024-02-28',
    unitPrice: 20,
    monthlyFee: 2400,
    memo: '无。'
  },
  { 
    id: '4', 
    roomNumber: '1201', 
    companyName: '未来金融集团', 
    area: 400, 
    contactName: '赵铁柱', 
    phoneNumber: '136-3333-4444',
    contractStart: '2021-01-01',
    contractEnd: '2026-12-31',
    unitPrice: 20,
    monthlyFee: 8000,
    memo: 'VIP客户。'
  },
];

export const INITIAL_PROPERTY_FEES: PropertyFeeRecord[] = [
  { id: 'f1', tenantId: '1', month: '2023-11', amount: 5000, status: PaymentStatus.PAID, paymentDate: '2023-11-05' },
  { id: 'f2', tenantId: '2', month: '2023-11', amount: 3600, status: PaymentStatus.PENDING },
  { id: 'f3', tenantId: '3', month: '2023-11', amount: 2400, status: PaymentStatus.PAID, paymentDate: '2023-11-03' },
  { id: 'f4', tenantId: '4', month: '2023-11', amount: 8000, status: PaymentStatus.OVERDUE },
];

export const INITIAL_UTILITIES: UtilityRecord[] = [
  { id: 'u1', tenantId: '1', meterName: '主表-01', month: '2023-11', type: 'ELECTRICITY', baseReading: 1200, currentReading: 1450, rate: 1.2, totalCost: 300, status: PaymentStatus.PAID },
  { id: 'u2', tenantId: '2', meterName: '主表-01', month: '2023-11', type: 'ELECTRICITY', baseReading: 800, currentReading: 950, rate: 1.2, totalCost: 180, status: PaymentStatus.PENDING },
];

export const INITIAL_AC_RECORDS: ACConsumptionRecord[] = [
  { id: 'a1', tenantId: '1', month: '2023-11', coolingUnits: 450, settlementRate: 0.8, totalCost: 360, status: PaymentStatus.PAID },
  { id: 'a2', tenantId: '4', month: '2023-11', coolingUnits: 1200, settlementRate: 0.8, totalCost: 960, status: PaymentStatus.PENDING },
];

export const RATES = {
  PROPERTY_FEE_PER_SQM: 20,
  ELECTRICITY_PER_KWH: 1.2,
  WATER_PER_TON: 4.5,
  AC_PER_UNIT: 0.8,
};
