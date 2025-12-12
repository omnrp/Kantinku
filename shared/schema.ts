import { pgTable, text, varchar, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoles = ["master_admin", "admin", "student", "lecturer", "seller"] as const;
export type UserRole = typeof userRoles[number];

export const orderStatuses = ["pending", "processing", "delivering", "completed", "cancelled"] as const;
export type OrderStatus = typeof orderStatuses[number];

export const paymentMethods = ["cod", "bank_transfer", "ewallet", "pay_at_canteen"] as const;
export type PaymentMethod = typeof paymentMethods[number];

export const deliveryTypes = ["pickup", "delivery"] as const;
export type DeliveryType = typeof deliveryTypes[number];

export const menuCategories = ["makanan", "minuman", "snack", "dessert"] as const;
export type MenuCategory = typeof menuCategories[number];

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().$type<UserRole>(),
  isVerified: boolean("is_verified").default(false),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  email: true,
  role: true,
  phone: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Menu items table
export const menuItems = pgTable("menu_items", {
  id: varchar("id").primaryKey(),
  sellerId: varchar("seller_id").notNull(),
  sellerName: text("seller_name").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  category: text("category").notNull().$type<MenuCategory>(),
  image: text("image"),
  stock: integer("stock").notNull().default(0),
  isAvailable: boolean("is_available").default(true),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({
  id: true,
});

export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect;

// Cart items
export interface CartItem {
  menuItemId: string;
  menuItem: MenuItem;
  quantity: number;
}

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  userName: text("user_name").notNull(),
  sellerId: varchar("seller_id").notNull(),
  sellerName: text("seller_name").notNull(),
  items: text("items").notNull(), // JSON string of CartItem[]
  totalAmount: integer("total_amount").notNull(),
  status: text("status").notNull().$type<OrderStatus>(),
  paymentMethod: text("payment_method").notNull().$type<PaymentMethod>(),
  paymentProof: text("payment_proof"),
  deliveryType: text("delivery_type").notNull().$type<DeliveryType>(),
  deliveryLocation: text("delivery_location"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// For frontend use
export interface OrderWithItems extends Omit<Order, 'items'> {
  items: CartItem[];
}

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;

// Register schema
export const registerSchema = insertUserSchema.extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type RegisterData = z.infer<typeof registerSchema>;

// Analytics data types
export interface AnalyticsData {
  totalUsers: number;
  totalSellers: number;
  totalOrders: number;
  totalRevenue: number;
  ordersByStatus: Record<OrderStatus, number>;
  revenueByDay: { date: string; revenue: number }[];
  topSellingItems: { name: string; count: number }[];
}
