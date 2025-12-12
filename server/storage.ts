import {
  type User,
  type InsertUser,
  type MenuItem,
  type InsertMenuItem,
  type Order,
  type InsertOrder,
  type OrderWithItems,
  type CartItem,
  type AnalyticsData,
  type OrderStatus,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined>;

  // Menu Items
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  getAllMenuItems(): Promise<MenuItem[]>;
  getMenuItemsBySeller(sellerId: string): Promise<MenuItem[]>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: string): Promise<boolean>;

  // Orders
  getOrder(id: string): Promise<OrderWithItems | undefined>;
  getAllOrders(): Promise<OrderWithItems[]>;
  getOrdersByUser(userId: string): Promise<OrderWithItems[]>;
  getOrdersBySeller(sellerId: string): Promise<OrderWithItems[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order | undefined>;

  // Analytics
  getAnalytics(): Promise<AnalyticsData>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private menuItems: Map<string, MenuItem>;
  private orders: Map<string, Order>;

  constructor() {
    this.users = new Map();
    this.menuItems = new Map();
    this.orders = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed admin users
    const masterAdmin: User = {
      id: "master-admin-1",
      username: "masteradmin",
      password: "admin123",
      name: "Super Admin",
      email: "masteradmin@kantiku.com",
      role: "master_admin",
      isVerified: true,
      phone: "08123456789",
      createdAt: new Date(),
    };
    this.users.set(masterAdmin.id, masterAdmin);

    const admin: User = {
      id: "admin-1",
      username: "admin",
      password: "admin123",
      name: "Admin Kantin",
      email: "admin@kantiku.com",
      role: "admin",
      isVerified: true,
      phone: "08123456780",
      createdAt: new Date(),
    };
    this.users.set(admin.id, admin);

    // Seed seller
    const seller: User = {
      id: "seller-1",
      username: "warungbu",
      password: "seller123",
      name: "Warung Bu Siti",
      email: "busiti@kantiku.com",
      role: "seller",
      isVerified: true,
      phone: "08123456781",
      createdAt: new Date(),
    };
    this.users.set(seller.id, seller);

    // Seed student
    const student: User = {
      id: "student-1",
      username: "budi",
      password: "budi123",
      name: "Budi Santoso",
      email: "budi@student.ac.id",
      role: "student",
      isVerified: true,
      phone: "08123456782",
      createdAt: new Date(),
    };
    this.users.set(student.id, student);

    // Seed menu items
    const menuItemsData: Omit<MenuItem, "id">[] = [
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Nasi Goreng Spesial",
        description: "Nasi goreng dengan telur, ayam suwir, dan kerupuk",
        price: 18000,
        category: "makanan",
        image: null,
        stock: 50,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Mie Ayam Komplit",
        description: "Mie ayam dengan pangsit dan bakso",
        price: 15000,
        category: "makanan",
        image: null,
        stock: 40,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Ayam Geprek Sambal Matah",
        description: "Ayam geprek crispy dengan sambal matah khas Bali",
        price: 20000,
        category: "makanan",
        image: null,
        stock: 30,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Bakso Urat Jumbo",
        description: "Bakso urat jumbo dengan kuah kaldu sapi",
        price: 22000,
        category: "makanan",
        image: null,
        stock: 25,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Sate Ayam Madura",
        description: "10 tusuk sate ayam dengan bumbu kacang",
        price: 25000,
        category: "makanan",
        image: null,
        stock: 35,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Gado-Gado Betawi",
        description: "Sayuran segar dengan bumbu kacang dan kerupuk",
        price: 16000,
        category: "makanan",
        image: null,
        stock: 20,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Es Teh Manis",
        description: "Teh manis dingin segar",
        price: 5000,
        category: "minuman",
        image: null,
        stock: 100,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Es Jeruk Peras",
        description: "Jeruk peras segar dengan es",
        price: 8000,
        category: "minuman",
        image: null,
        stock: 80,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Gorengan Campur",
        description: "Tahu, tempe, bakwan (5 pcs)",
        price: 10000,
        category: "snack",
        image: null,
        stock: 50,
        isAvailable: true,
      },
      {
        sellerId: "seller-1",
        sellerName: "Warung Bu Siti",
        name: "Es Cendol",
        description: "Cendol dengan santan dan gula merah",
        price: 10000,
        category: "dessert",
        image: null,
        stock: 40,
        isAvailable: true,
      },
    ];

    menuItemsData.forEach((item, index) => {
      const id = `menu-${index + 1}`;
      this.menuItems.set(id, { id, ...item });
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user = {
      id,
      username: insertUser.username,
      password: insertUser.password,
      name: insertUser.name,
      email: insertUser.email,
      role: insertUser.role as User["role"],
      phone: insertUser.phone || null,
      isVerified: insertUser.role !== "seller",
      createdAt: new Date(),
    } satisfies User;
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, isVerified };
    this.users.set(id, updated);
    return updated;
  }

  // Menu Item methods
  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async getAllMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItemsBySeller(sellerId: string): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(
      (item) => item.sellerId === sellerId
    );
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = randomUUID();
    const menuItem = {
      id,
      sellerId: item.sellerId,
      sellerName: item.sellerName,
      name: item.name,
      description: item.description || null,
      price: item.price,
      category: item.category as MenuItem["category"],
      image: item.image || null,
      stock: item.stock ?? 0,
      isAvailable: item.isAvailable ?? true,
    } satisfies MenuItem;
    this.menuItems.set(id, menuItem);
    return menuItem;
  }

  async updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const existing = this.menuItems.get(id);
    if (!existing) return undefined;
    const updated: MenuItem = {
      ...existing,
      ...item,
      category: (item.category as MenuItem["category"]) || existing.category,
    };
    this.menuItems.set(id, updated);
    return updated;
  }

  async deleteMenuItem(id: string): Promise<boolean> {
    return this.menuItems.delete(id);
  }

  // Order methods
  private parseOrderItems(order: Order): OrderWithItems {
    try {
      const items: CartItem[] = JSON.parse(order.items);
      return { ...order, items };
    } catch {
      return { ...order, items: [] };
    }
  }

  async getOrder(id: string): Promise<OrderWithItems | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    return this.parseOrderItems(order);
  }

  async getAllOrders(): Promise<OrderWithItems[]> {
    return Array.from(this.orders.values())
      .map((order) => this.parseOrderItems(order))
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }

  async getOrdersByUser(userId: string): Promise<OrderWithItems[]> {
    return Array.from(this.orders.values())
      .filter((order) => order.userId === userId)
      .map((order) => this.parseOrderItems(order))
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }

  async getOrdersBySeller(sellerId: string): Promise<OrderWithItems[]> {
    return Array.from(this.orders.values())
      .filter((order) => order.sellerId === sellerId)
      .map((order) => this.parseOrderItems(order))
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }

  async createOrder(orderData: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order = {
      id,
      userId: orderData.userId,
      userName: orderData.userName,
      sellerId: orderData.sellerId,
      sellerName: orderData.sellerName,
      items: typeof orderData.items === "string" ? orderData.items : JSON.stringify(orderData.items),
      totalAmount: orderData.totalAmount,
      status: orderData.status as Order["status"],
      paymentMethod: orderData.paymentMethod as Order["paymentMethod"],
      paymentProof: orderData.paymentProof || null,
      deliveryType: orderData.deliveryType as Order["deliveryType"],
      deliveryLocation: orderData.deliveryLocation || null,
      notes: orderData.notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } satisfies Order;
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, status, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  // Analytics
  async getAnalytics(): Promise<AnalyticsData> {
    const users = await this.getAllUsers();
    const orders = await this.getAllOrders();

    const ordersByStatus: Record<OrderStatus, number> = {
      pending: 0,
      processing: 0,
      delivering: 0,
      completed: 0,
      cancelled: 0,
    };

    orders.forEach((order) => {
      ordersByStatus[order.status]++;
    });

    const completedOrders = orders.filter((o) => o.status === "completed");
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split("T")[0];
    });

    const revenueByDay = last7Days.map((day) => {
      const dayOrders = completedOrders.filter((o) => {
        if (!o.createdAt) return false;
        return new Date(o.createdAt).toISOString().split("T")[0] === day;
      });
      return {
        date: day,
        revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      };
    });

    const itemCounts: Record<string, number> = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const name = item.menuItem.name;
        itemCounts[name] = (itemCounts[name] || 0) + item.quantity;
      });
    });

    const topSellingItems = Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalUsers: users.filter((u) => u.role === "student" || u.role === "lecturer").length,
      totalSellers: users.filter((u) => u.role === "seller" && u.isVerified).length,
      totalOrders: orders.length,
      totalRevenue,
      ordersByStatus,
      revenueByDay,
      topSellingItems,
    };
  }
}

export const storage = new MemStorage();
