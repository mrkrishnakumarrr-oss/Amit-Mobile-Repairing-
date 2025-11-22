
import { BusinessInfo, ServiceType, NotificationSettings } from './types';

export const BUSINESS_DETAILS: BusinessInfo = {
  name: "Amit Mobile Repairing & Electronic Centre",
  shortName: "Amit Mobile",
  legalName: "Amit Mobile Repairing & Electronic Centre",
  owner: "Krishna Vishwakarma",
  email: "mrkrishnakumarrr@gmail.com",
  address: "Shop No 18, Sudama Yadav Katra, Pandey Chak Chourha, Hata Road, Deoria - 274201",
  city: "Deoria",
  state: "Uttar Pradesh",
  pincode: "274201",
  mapLink: "https://maps.app.goo.gl/XJtahPcU7TZR2pt8A?g_st=aw",
  phone: "9919768253",
  upiId: "9919768253@ybl",
  showQr: true,
  bankName: "State Bank of India",
  accountNo: "XXXXXXX1234",
  ifsc: "SBIN0001234"
};

export const ADMIN_EMAIL = "mrkrishnakumarrr@gmail.com";
export const INITIAL_ADMIN_PASS = "123";

export const DEFAULT_SETTINGS: NotificationSettings = {
  whatsappTemplate: "नमस्ते {firstName}, आपका बिल {invoiceId} तैयार है। कुल राशि ₹{total}। धन्यवाद, Amit Mobile.",
  autoSendWhatsapp: true,
  invoiceFooterNote: "Thank you for your business!",
  invoicePrefix: "INV",
  termsAndConditions: "1. Goods once sold will not be taken back.\n2. Warranty on replaced parts only (Touch/Display 30 days).\n3. No warranty on liquid damage."
};

export const SERVICES_LIST = [
  {
    id: ServiceType.MOBILE_REPAIR,
    title: "Mobile Repairing",
    desc: "Screen replacement, battery issues, motherboard repair.",
    icon: "Smartphone"
  },
  {
    id: ServiceType.CCTV,
    title: "CCTV Installation",
    desc: "Secure your home and business with HD cameras.",
    icon: "Camera"
  },
  {
    id: ServiceType.RECHARGE_SIM,
    title: "Recharge & SIM",
    desc: "All mobile recharges available: Jio, Airtel, Vi, BSNL.",
    icon: "Signal"
  },
  {
    id: ServiceType.VIDEO_EDITING,
    title: "Video Editing",
    desc: "Professional wedding album and video mixing.",
    icon: "Video"
  },
  {
    id: ServiceType.WEDDING_CARD,
    title: "Wedding Cards",
    desc: "Premium design and printing for invitations.",
    icon: "FileHeart"
  },
  {
    id: ServiceType.FLEX_PRINTING,
    title: "Flex Printing",
    desc: "High quality banners and posters.",
    icon: "Printer"
  }
];