import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertMenuItemSchema, insertOrderSchema, loginSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    next();
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.session.user || req.session.user.role !== "master_admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  };

  const requireOrderAccess = (req: any, res: any, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = req.session.user;
    const { seller } = req.query;
    
    // Admin can access all
    if (user.role === "master_admin") {
      return next();
    }
    
    // Seller can access their own orders
    if (seller && typeof seller === "string" && user.role === "seller" && user.id === seller) {
      return next();
    }
    
    // Student/lecturer can access their own orders (if user query)
    const { user: userQuery } = req.query;
    if (userQuery && typeof userQuery === "string" && (user.role === "student" || user.role === "lecturer") && user.id === userQuery) {
      return next();
    }
    
    return res.status(403).json({ error: "Access denied" });
  };

  const requireMasterAdmin = (req: any, res: any, next: any) => {
    if (!req.session.user || req.session.user.role !== "master_admin") {
      return res.status(403).json({ error: "Master admin access required" });
    }
    next();
  };

  const requireOrderStatusAccess = async (req: any, res: any, next: any) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = req.session.user;
    
    // Admin can update any order
    if (user.role === "master_admin") {
      return next();
    }
    
    // Seller can update their own orders
    if (user.role === "seller") {
      const order = await storage.getOrder(req.params.id);
      if (order && order.sellerId === user.id) {
        return next();
      }
    }
    
    return res.status(403).json({ error: "Access denied" });
  };
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        return res.status(400).json({ error: "Username already exists" });
      }
      
      const user = await storage.createUser(data);
      const { password, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(data.username);
      if (!user || user.password !== data.password) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      
      req.session.user = { id: user.id, role: user.role };
      const { password, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Could not log out" });
      }
      res.json({ message: "Logged out" });
    });
  });

  // User routes
  app.get("/api/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const verifyUserSchema = z.object({
    isVerified: z.boolean(),
  });

  app.patch("/api/users/:id/verify", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { isVerified } = verifyUserSchema.parse(req.body);
      
      const user = await storage.updateUserVerification(id, isVerified);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const updateRoleSchema = z.object({
    role: z.enum(["master_admin", "student", "lecturer", "seller"]),
  });

  app.patch("/api/users/:id/role", requireMasterAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = updateRoleSchema.parse(req.body);
      console.log("Updating role for user", id, "to", role);
      
      const user = await storage.updateUserRole(id, role);
      if (!user) {
        console.log("User not found:", id);
        return res.status(404).json({ error: "User not found" });
      }
      
      console.log("Role updated successfully:", user);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating role:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/users/:id", requireMasterAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      
      const success = await storage.deleteUser(id);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Menu routes
  app.get("/api/menu", async (req, res) => {
    try {
      const { seller } = req.query;
      
      let items;
      if (seller && typeof seller === "string") {
        items = await storage.getMenuItemsBySeller(seller);
      } else {
        items = await storage.getAllMenuItems();
      }
      
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/menu/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const item = await storage.getMenuItem(id);
      
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/menu", async (req, res) => {
    try {
      const data = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(data);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const updateMenuItemSchema = insertMenuItemSchema.partial();

  app.patch("/api/menu/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = updateMenuItemSchema.parse(req.body);
      const item = await storage.updateMenuItem(id, data);
      
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/menu/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteMenuItem(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Order routes
  app.get("/api/orders", requireOrderAccess, async (req, res) => {
    try {
      const { user, seller } = req.query;
      
      let orders;
      if (user && typeof user === "string") {
        orders = await storage.getOrdersByUser(user);
      } else if (seller && typeof seller === "string") {
        orders = await storage.getOrdersBySeller(seller);
      } else {
        orders = await storage.getAllOrders();
      }
      
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrder(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const body = {
        ...req.body,
        items: typeof req.body.items === "string" ? req.body.items : JSON.stringify(req.body.items),
      };
      const orderData = insertOrderSchema.parse(body);
      
      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create order error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const orderStatusSchema = z.object({
    status: z.enum(["pending", "processing", "delivering", "completed", "cancelled"]),
  });

  app.patch("/api/orders/:id/status", requireOrderStatusAccess, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = orderStatusSchema.parse(req.body);
      
      const order = await storage.updateOrderStatus(id, status);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Analytics route
  app.get("/api/analytics", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
