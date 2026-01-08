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
  type UserRole,
  type OrderStatus,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined>;
  updateUserRole(id: string, role: UserRole): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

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

    // Seed orders
    const order1: Order = {
      id: "order-1",
      userId: "student-1",
      userName: "Budi Santoso",
      items: [
        {
          menuItemId: "menu-1",
          name: "Nasi Goreng Spesial",
          price: 18000,
          quantity: 1,
          sellerId: "seller-1",
          sellerName: "Warung Bu Siti",
        },
      ],
      totalAmount: 18000,
      status: "completed",
      paymentMethod: "cod",
      deliveryType: "pickup",
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      notes: "",
    };
    this.orders.set(order1.id, order1);

    const order2: Order = {
      id: "order-2",
      userId: "student-1",
      userName: "Budi Santoso",
      items: [
        {
          menuItemId: "menu-2",
          name: "Mie Ayam Komplit",
          price: 15000,
          quantity: 2,
          sellerId: "seller-1",
          sellerName: "Warung Bu Siti",
        },
      ],
      totalAmount: 30000,
      status: "processing",
      paymentMethod: "bank_transfer",
      deliveryType: "delivery",
      createdAt: new Date(),
      notes: "Antar ke ruang 101",
    };
    this.orders.set(order2.id, order2);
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

  async updateUserRole(id: string, role: UserRole): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, role };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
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

export class DbStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;
  private sql: postgres.Sql;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is required for DbStorage");
    }
    this.sql = postgres(process.env.DATABASE_URL);
    this.db = drizzle(this.sql, { schema });
    this.seedData();
  }

  private async seedData() {
    // Check if admin already exists
    const existingAdmin = await this.getUserByUsername("admin");
    if (existingAdmin) return; // Already seeded

    // Seed admin users
    const masterAdmin: InsertUser = {
      username: "masteradmin",
      password: "admin123",
      name: "Super Admin",
      email: "masteradmin@kantiku.com",
      role: "master_admin",
      phone: "08123456789",
    };
    await this.createUser(masterAdmin);

    // Seed seller
    const seller: InsertUser = {
      username: "warungbu",
      password: "seller123",
      name: "Warung Bu Siti",
      email: "busiti@kantiku.com",
      role: "seller",
      phone: "08123456781",
    };
    const createdSeller = await this.createUser(seller);

    // Seed menu items
    const menuItemsData: Omit<MenuItem, "id" | "sellerId" | "sellerName">[] = [
      {
        name: "Nasi Goreng Spesial",
        description: "Nasi goreng dengan telur, ayam suwir, dan kerupuk",
        price: 18000,
        category: "makanan",
        image: null,
        stock: 50,
        isAvailable: true,
      },
      {
        name: "Mie Ayam Komplit",
        description: "Mie ayam dengan pangsit dan bakso",
        price: 15000,
        category: "makanan",
        image: null,
        stock: 40,
        isAvailable: true,
      },
      {
        name: "Ayam Geprek Sambal Matah",
        description: "Ayam geprek crispy dengan sambal matah khas Bali",
        price: 20000,
        category: "makanan",
        image: null,
        stock: 30,
        isAvailable: true,
      },
      {
        name: "Bakso Urat Jumbo",
        description: "Bakso urat jumbo dengan kuah kaldu sapi",
        price: 22000,
        category: "makanan",
        image: null,
        stock: 25,
        isAvailable: true,
      },
      {
        name: "Sate Ayam Madura",
        description: "10 tusuk sate ayam dengan bumbu kacang",
        price: 25000,
        category: "makanan",
        image: null,
        stock: 35,
        isAvailable: true,
      },
      {
        name: "Gado-Gado Betawi",
        description: "Sayuran segar dengan bumbu kacang dan kerupuk",
        price: 16000,
        category: "makanan",
        image: null,
        stock: 20,
        isAvailable: true,
      },
      {
        name: "Es Teh Manis",
        description: "Teh manis dingin segar",
        price: 5000,
        category: "minuman",
        image: null,
        stock: 100,
        isAvailable: true,
      },
      {
        name: "Es Jeruk Peras",
        description: "Jeruk peras segar dengan es",
        price: 8000,
        category: "minuman",
        image: null,
        stock: 80,
        isAvailable: true,
      },
      {
        name: "Gorengan Campur",
        description: "Tahu, tempe, bakwan (5 pcs)",
        price: 10000,
        category: "snack",
        image: null,
        stock: 50,
        isAvailable: true,
      },
      {
        name: "Es Cendol",
        description: "Cendol dengan santan dan gula merah",
        price: 10000,
        category: "dessert",
        image: null,
        stock: 40,
        isAvailable: true,
      },
    ];

    for (const item of menuItemsData) {
      await this.createMenuItem({
        ...item,
        sellerId: createdSeller.id,
        sellerName: createdSeller.name,
      });
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser = {
      id,
      username: user.username,
      password: user.password,
      name: user.name,
      email: user.email,
      role: user.role as User["role"],
      phone: user.phone || null,
      isVerified: user.role !== "seller",
      createdAt: new Date(),
    } satisfies User;
    console.log("Creating user:", newUser);
    await this.db.insert(schema.users).values(newUser);
    console.log("User created successfully");
    return newUser;
  }

  async getAllUsers(): Promise<User[]> {
    return await this.db.select().from(schema.users);
  }

  async updateUserVerification(id: string, isVerified: boolean): Promise<User | undefined> {
    const result = await this.db
      .update(schema.users)
      .set({ isVerified })
      .where(eq(schema.users.id, id))
      .returning();
    return result[0];
  }

  async updateUserRole(id: string, role: UserRole): Promise<User | undefined> {
    console.log("DbStorage.updateUserRole called with id:", id, "role:", role);
    const result = await this.db
      .update(schema.users)
      .set({ role })
      .where(eq(schema.users.id, id))
      .returning();
    console.log("Update result:", result);
    return result[0];
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await this.db.delete(schema.users).where(eq(schema.users.id, id));
    return result.rowCount > 0;
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    const result = await this.db.select().from(schema.menuItems).where(eq(schema.menuItems.id, id)).limit(1);
    return result[0];
  }

  async getAllMenuItems(): Promise<MenuItem[]> {
    return await this.db.select().from(schema.menuItems);
  }

  async getMenuItemsBySeller(sellerId: string): Promise<MenuItem[]> {
    return await this.db.select().from(schema.menuItems).where(eq(schema.menuItems.sellerId, sellerId));
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = randomUUID();
    const newItem = {
      id,
      sellerId: item.sellerId,
      sellerName: item.sellerName,
      name: item.name,
      description: item.description || null,
      price: item.price,
      category: item.category as MenuItem["category"],
      image: item.image || null,
      stock: item.stock,
      isAvailable: item.isAvailable ?? true,
    } satisfies MenuItem;
    await this.db.insert(schema.menuItems).values(newItem);
    return newItem;
  }

  async updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const updateData: Partial<MenuItem> = {};
    if (item.name !== undefined) updateData.name = item.name;
    if (item.description !== undefined) updateData.description = item.description;
    if (item.price !== undefined) updateData.price = item.price;
    if (item.category !== undefined) updateData.category = item.category as MenuItem["category"];
    if (item.image !== undefined) updateData.image = item.image;
    if (item.stock !== undefined) updateData.stock = item.stock;
    if (item.isAvailable !== undefined) updateData.isAvailable = item.isAvailable;

    const result = await this.db
      .update(schema.menuItems)
      .set(updateData)
      .where(eq(schema.menuItems.id, id))
      .returning();
    return result[0];
  }

  async deleteMenuItem(id: string): Promise<boolean> {
    const result = await this.db.delete(schema.menuItems).where(eq(schema.menuItems.id, id));
    return result.rowCount > 0;
  }

  async getOrder(id: string): Promise<OrderWithItems | undefined> {
    const order = await this.db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
    if (!order[0]) return undefined;
    return this.parseOrderItems(order[0]);
  }

  async getAllOrders(): Promise<OrderWithItems[]> {
    const orders = await this.db.select().from(schema.orders);
    return orders.map(order => this.parseOrderItems(order));
  }

  async getOrdersByUser(userId: string): Promise<OrderWithItems[]> {
    const orders = await this.db.select().from(schema.orders).where(eq(schema.orders.userId, userId));
    return orders.map(order => this.parseOrderItems(order)).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  async getOrdersBySeller(sellerId: string): Promise<OrderWithItems[]> {
    const orders = await this.db.select().from(schema.orders).where(eq(schema.orders.sellerId, sellerId));
    return orders.map(order => this.parseOrderItems(order)).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder = {
      id,
      userId: order.userId,
      userName: order.userName,
      sellerId: order.sellerId,
      sellerName: order.sellerName,
      items: typeof order.items === "string" ? order.items : JSON.stringify(order.items),
      totalAmount: order.totalAmount,
      status: order.status as Order["status"],
      paymentMethod: order.paymentMethod as Order["paymentMethod"],
      paymentProof: order.paymentProof || null,
      deliveryType: order.deliveryType as Order["deliveryType"],
      deliveryLocation: order.deliveryLocation || null,
      notes: order.notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } satisfies Order;
    await this.db.insert(schema.orders).values(newOrder);
    return newOrder;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order | undefined> {
    const result = await this.db
      .update(schema.orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(schema.orders.id, id))
      .returning();
    return result[0];
  }

  private parseOrderItems(order: Order): OrderWithItems {
    let items: CartItem[] = [];
    try {
      items = JSON.parse(order.items as string);
    } catch (error) {
      console.error("Failed to parse order items:", error);
    }
    return {
      ...order,
      items,
    };
  }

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

export const storage = process.env.DATABASE_URL ? new DbStorage() : new MemStorage();
