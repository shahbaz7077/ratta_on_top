export type Page<T> = { items: T[]; page: number; limit: number; total: number };

export type Application = {
  id: string;
  shopName: string;
  description: string | null;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  user: { id: string; name: string; phone: string };
};

export type AdminUser = {
  id: string;
  name: string;
  phone: string;
  role: 'customer' | 'seller' | 'admin';
  status: 'active' | 'suspended' | 'banned';
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export type  clientdata = {
id: string;
name: string;
phone: string;
deal: string;
total: number;
paid: number;
appointment: string;
status: "active" | "completed";

} 
