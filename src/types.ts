export type UserRole = "customer" | "manager" | "admin";
export type AccountStatus = "active" | "inactive";

export interface UserProfile {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  image?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  businessImage?: string;
  packageCount?: number;
  bookingCount?: number;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  icon?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  image?: string;
}

export interface CateringPackage {
  _id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  managerId: string;
  managerName: string;
  businessName?: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  menuItems: MenuItem[];
  isAvailable: boolean;
  isFeatured: boolean;
  createdAt?: string;
  manager?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    image?: string;
    businessName?: string;
    businessDescription?: string;
    businessImage?: string;
  } | null;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface Booking {
  _id: string;
  packageId: string;
  packageTitle: string;
  packageImage: string;
  categoryName: string;
  includedMenuItems: MenuItem[];
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  managerName: string;
  businessName?: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  pricePerPerson: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  hasReviewed?: boolean;
  statusHistory?: Array<{
    status: string;
    updatedBy: string;
    updatedAt: string;
    note?: string;
  }>;
  paymentInfo?: PaymentRecord | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageTitle: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  managerName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  packageTitle?: string;
  customerName: string;
  customerImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}