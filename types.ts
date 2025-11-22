
export enum ServiceType {
  MOBILE_REPAIR = 'Mobile Repairing',
  CCTV = 'CCTV Installation',
  RECHARGE_SIM = 'Mobile Recharge & New SIM',
  VIDEO_EDITING = 'Video Editing & Album',
  WEDDING_CARD = 'Wedding Card Design & Printing',
  FLEX_PRINTING = 'Flex/Banner Printing',
  OTHER = 'Other'
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address?: string;
  gstin?: string;
  createdAt: number;
  totalVisits: number;
}

export interface Appointment {
  id: string;
  customerId?: string; 
  customerName: string; 
  phone: string;
  email?: string;
  address?: string;
  serviceType: ServiceType;
  
  // Device Details
  deviceBrand?: string;
  deviceModel?: string;
  imeiOrSerial?: string;
  accessories?: string; // charger, cover etc
  
  // Issue & Cost
  description: string; // Problem
  estimatedCost: number;
  advanceAmount: number;
  
  // New Field
  paymentMode: 'Cash' | 'Online / UPI' | 'Pending';

  // Files
  images?: string[]; // Array of file names/urls
  
  date: string;
  time: string;
  status: 'Pending' | 'Approved' | 'Repairing' | 'Completed' | 'Cancelled' | 'Delivered';
  paymentStatus: 'Unpaid' | 'Paid' | 'Partial';
  createdAt: number;
  completedAt?: number;
}

export interface NotificationSettings {
  whatsappTemplate: string;
  autoSendWhatsapp: boolean;
  invoiceFooterNote: string;
  invoicePrefix: string;
  termsAndConditions: string;
}

export interface BusinessInfo {
  name: string;
  shortName: string;
  legalName: string;
  owner: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  gstin?: string;
  upiId?: string;
  showQr?: boolean;
  bankName?: string;
  accountNo?: string;
  ifsc?: string;
  branch?: string;
  mapLink?: string;
}

export interface BillItem {
  description: string;
  qty: number;
  unitPrice: number;
  total: number;
  taxRate: number;
  hsn?: string;
}

export interface Bill {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  customerGstin?: string;
  date: string;
  items: BillItem[];
  subTotal: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  roundOff: number;
  discount: number;
  grandTotal: number;
  paymentMode: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  unitPrice: number;
  costPrice: number;
}
