
import { Appointment, Customer, Bill, InventoryItem, NotificationSettings, BusinessInfo } from '../types';
import { BUSINESS_DETAILS, DEFAULT_SETTINGS } from '../constants';

const APP_KEY = 'amit_mobile_appointments';
const CUST_KEY = 'amit_mobile_customers';
const BILL_KEY = 'amit_mobile_bills';
const INV_KEY = 'amit_mobile_inventory'; // Inventory Items
const AUTH_KEY = 'amit_mobile_auth';
const SETTINGS_KEY = 'amit_mobile_settings';
const CONTENT_KEY = 'amit_mobile_content';

// Initialize Content
if (!localStorage.getItem(CONTENT_KEY)) {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(BUSINESS_DETAILS));
}

// --- APPOINTMENTS ---
export const getStoredAppointments = (): Appointment[] => {
  const data = localStorage.getItem(APP_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveAppointment = (appt: Appointment): void => {
  const list = getStoredAppointments();
  list.unshift(appt);
  localStorage.setItem(APP_KEY, JSON.stringify(list));
};

export const updateAppointment = (updated: Appointment): void => {
  const list = getStoredAppointments();
  const idx = list.findIndex(a => a.id === updated.id);
  if (idx !== -1) {
    list[idx] = updated;
    localStorage.setItem(APP_KEY, JSON.stringify(list));
  }
};

export const deleteAppointment = (id: string): void => {
  const list = getStoredAppointments().filter(a => a.id !== id);
  localStorage.setItem(APP_KEY, JSON.stringify(list));
};

// --- CUSTOMERS ---
export const getStoredCustomers = (): Customer[] => {
  const data = localStorage.getItem(CUST_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveCustomer = (customer: Customer): void => {
  const list = getStoredCustomers();
  // Check if exists by ID or Phone
  const idx = list.findIndex(c => c.id === customer.id || (c.phone && c.phone === customer.phone));
  if (idx !== -1) {
    // Update existing
    list[idx] = { ...list[idx], ...customer }; 
  } else {
    // Add new
    list.unshift(customer);
  }
  localStorage.setItem(CUST_KEY, JSON.stringify(list));
};

export const deleteCustomer = (id: string): void => {
  const list = getStoredCustomers().filter(c => c.id !== id);
  localStorage.setItem(CUST_KEY, JSON.stringify(list));
};

export const incrementCustomerVisits = (customerId: string) => {
  const list = getStoredCustomers();
  const idx = list.findIndex(c => c.id === customerId);
  if (idx !== -1) {
    list[idx].totalVisits = (list[idx].totalVisits || 0) + 1;
    localStorage.setItem(CUST_KEY, JSON.stringify(list));
  }
};

// --- BILLS (New Invoice System) ---
export const getStoredBills = (): Bill[] => {
  const data = localStorage.getItem(BILL_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveBill = (bill: Bill): void => {
  const list = getStoredBills();
  // Check if update or new
  const idx = list.findIndex(b => b.id === bill.id);
  if (idx !== -1) {
    list[idx] = bill;
  } else {
    list.unshift(bill); // Add to top
    // Update inventory stock only for new finalized bills could be tricky here if editing allowed
    // For simplicity in this MVP, we assume stock is deducted when 'Save Bill' is clicked for a new bill
  }
  localStorage.setItem(BILL_KEY, JSON.stringify(list));
  
  // Also update customer visit count if it's a new bill
  if(idx === -1 && bill.customerId) {
    incrementCustomerVisits(bill.customerId);
  }
};

export const deleteBill = (id: string): void => {
  const list = getStoredBills().filter(b => b.id !== id);
  localStorage.setItem(BILL_KEY, JSON.stringify(list));
};

// --- INVENTORY ---
export const getStoredInventory = (): InventoryItem[] => {
  const data = localStorage.getItem(INV_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveInventoryItem = (item: InventoryItem): void => {
  const list = getStoredInventory();
  const idx = list.findIndex(i => i.id === item.id);
  if (idx !== -1) {
    list[idx] = item;
  } else {
    list.push(item);
  }
  localStorage.setItem(INV_KEY, JSON.stringify(list));
};

export const deleteInventoryItem = (id: string): void => {
  const list = getStoredInventory().filter(i => i.id !== id);
  localStorage.setItem(INV_KEY, JSON.stringify(list));
};

export const updateStock = (itemId: string, qtyChange: number) => {
  const list = getStoredInventory();
  const idx = list.findIndex(i => i.id === itemId);
  if (idx !== -1) {
    list[idx].stock -= qtyChange; // Decrease by sold amount
    localStorage.setItem(INV_KEY, JSON.stringify(list));
  }
};

// --- SETTINGS / AUTH ---
export const getStoredSettings = (): NotificationSettings => {
  const data = localStorage.getItem(SETTINGS_KEY);
  return data ? JSON.parse(data) : DEFAULT_SETTINGS;
};

export const saveStoredSettings = (settings: NotificationSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const getStoredBusinessInfo = (): BusinessInfo => {
  const data = localStorage.getItem(CONTENT_KEY);
  return data ? JSON.parse(data) : BUSINESS_DETAILS;
};

export const saveBusinessInfo = (info: BusinessInfo) => {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(info));
};

export const getAdminPass = () => {
  return localStorage.getItem(AUTH_KEY + '_pass');
};

export const setAdminPass = (pass: string) => {
  localStorage.setItem(AUTH_KEY + '_pass', pass);
};
