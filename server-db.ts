import fs from "fs";
import path from "path";
import crypto from "crypto";
import { User, Product, Order, OrderStatus, ShippingDetails } from "./src/types";

const DB_FILE = path.join(process.cwd(), "db.json");

interface DatabaseSchema {
  users: User[];
  products: Product[];
  orders: Order[];
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Quantum Noise-Canceling Headphones",
    description: "Experience premium, immersive audio with adaptive hybrid active noise-canceling technology, 40-hour battery life, and ultra-plush memory foam earcups.",
    price: 199.99,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    stock: 12,
    featured: true
  },
  {
    id: "prod-2",
    name: "AeroFit Comfort Running Shoes",
    description: "Engineered with high-rebound cushioning and a breathable knit upper. Designed to maximize stride efficiency and provide all-day ankle support.",
    price: 89.50,
    category: "Sports & Fitness",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    stock: 25,
    featured: true
  },
  {
    id: "prod-3",
    name: "Minimalist Double-Wall Water Bottle",
    description: "Vacuum-insulated double-wall stainless steel keeps your drinks ice-cold for 24 hours or steaming hot for 12. Leak-proof sports cap included.",
    price: 29.00,
    category: "Sports & Fitness",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
    stock: 40,
    featured: false
  },
  {
    id: "prod-4",
    name: "Modern Ergonomic Office Chair",
    description: "Premium mesh backing with full lumbar adjustment, 3D armrests, and dynamic tilt-lock to optimize postures and relieve back pain during long hours.",
    price: 249.00,
    category: "Home & Living",
    imageUrl: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&auto=format&fit=crop&q=80",
    stock: 8,
    featured: true
  },
  {
    id: "prod-5",
    name: "Vintage Soft Washed Denim Jacket",
    description: "A timeless classic crafted from premium 100% organic cotton denim. Features a relaxed fit, custom metal buttons, and side welt pockets.",
    price: 79.00,
    category: "Apparel & Fashion",
    imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80",
    stock: 15,
    featured: true
  },
  {
    id: "prod-6",
    name: "Smart Ambient LED Table Lamp",
    description: "Sleek magnetic levitation design with 16 million colors, seamless app pairing, schedule settings, and a built-in 10W wireless fast-charging dock.",
    price: 45.00,
    category: "Home & Living",
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
    stock: 18,
    featured: false
  },
  {
    id: "prod-7",
    name: "NeoCharger 3-in-1 Wireless Dock",
    description: "Declutter your nightstand. Charge your phone, smart watch, and wireless earbuds concurrently with intelligent power sharing and overcharge protection.",
    price: 59.99,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1622445262465-2481c4574875?w=600&auto=format&fit=crop&q=80",
    stock: 30,
    featured: false
  },
  {
    id: "prod-8",
    name: "EcoCotton Everyday Canvas Tote",
    description: "Extra sturdy 16oz cotton duck canvas with double-stitched reinforced handles and interior zipper pockets. Perfect for groceries, gym, or commuting.",
    price: 24.50,
    category: "Apparel & Fashion",
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80",
    stock: 50,
    featured: false
  }
];

class FileDatabase {
  private data: DatabaseSchema = { users: [], products: [], orders: [] };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(raw);
        
        // Ensure initial products exist if db was initialized empty
        if (!this.data.products || this.data.products.length === 0) {
          this.data.products = [...INITIAL_PRODUCTS];
          this.save();
        }
        
        // Ensure defaults are arrays
        if (!this.data.users) this.data.users = [];
        if (!this.data.orders) this.data.orders = [];
      } else {
        // Build initial structure
        this.data = {
          users: [
            {
              id: "admin-1",
              name: "Demo Admin",
              email: "admin@ecommerce.com",
              role: "admin",
              passwordHash: hashPassword("admin123"),
              createdAt: new Date().toISOString()
            },
            {
              id: "user-1",
              name: "John Doe",
              email: "john@example.com",
              role: "user",
              passwordHash: hashPassword("user123"),
              createdAt: new Date().toISOString()
            }
          ],
          products: [...INITIAL_PRODUCTS],
          orders: [
            {
              id: "ord-test-1",
              userId: "user-1",
              userName: "John Doe",
              userEmail: "john@example.com",
              items: [
                {
                  id: "prod-1",
                  name: "Quantum Noise-Canceling Headphones",
                  price: 199.99,
                  quantity: 1
                },
                {
                  id: "prod-3",
                  name: "Minimalist Double-Wall Water Bottle",
                  price: 29.00,
                  quantity: 2
                }
              ],
              totalAmount: 257.99,
              shippingDetails: {
                fullName: "John Doe",
                addressLine: "123 Tech Square, Apt 4B",
                city: "San Francisco",
                state: "CA",
                zipCode: "94107",
                phone: "555-0199"
              },
              status: "Processing",
              createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString() // 3 hours ago
            }
          ]
        };
        this.save();
      }
    } catch (err) {
      console.error("Failed to load JSON database, initializing empty:", err);
      this.data = { users: [], products: [...INITIAL_PRODUCTS], orders: [] };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to save data safely:", err);
    }
  }

  // --- Users API ---
  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: Omit<User, "id" | "createdAt" | "passwordHash"> & { password?: string, passwordHash?: string }): User {
    const newUser: User = {
      id: "u-" + Math.random().toString(36).substr(2, 9),
      name: user.name,
      email: user.email.toLowerCase(),
      role: user.role || "user",
      passwordHash: user.password ? hashPassword(user.password) : (user.passwordHash || ""),
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- Products API ---
  getProducts(): Product[] {
    return this.data.products;
  }

  getProductById(id: string): Product | undefined {
    return this.data.products.find((p) => p.id === id);
  }

  createProduct(prod: Omit<Product, "id">): Product {
    const newProduct: Product = {
      ...prod,
      id: "prod-" + Math.random().toString(36).substr(2, 9)
    };
    this.data.products.push(newProduct);
    this.save();
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Omit<Product, "id">>): Product | undefined {
    const idx = this.data.products.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;

    this.data.products[idx] = {
      ...this.data.products[idx],
      ...updates
    };
    this.save();
    return this.data.products[idx];
  }

  deleteProduct(id: string): boolean {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter((p) => p.id !== id);
    const deleted = this.data.products.length < initialLen;
    if (deleted) this.save();
    return deleted;
  }

  // --- Orders API ---
  getOrders(): Order[] {
    return this.data.orders;
  }

  getOrdersByUserId(userId: string): Order[] {
    return this.data.orders.filter((o) => o.userId === userId);
  }

  getOrderById(id: string): Order | undefined {
    return this.data.orders.find((o) => o.id === id);
  }

  createOrder(orderData: Omit<Order, "id" | "createdAt" | "status">): Order {
    const newOrder: Order = {
      ...orderData,
      id: "ord-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      status: "Pending",
      createdAt: new Date().toISOString()
    };
    this.data.orders.push(newOrder);

    // Deduct stock levels atomically
    for (const item of orderData.items) {
      const p = this.getProductById(item.id);
      if (p) {
        const newStock = Math.max(0, p.stock - item.quantity);
        this.updateProduct(item.id, { stock: newStock });
      }
    }

    this.save();
    return newOrder;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
    const idx = this.data.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return undefined;

    this.data.orders[idx].status = status;
    this.save();
    return this.data.orders[idx];
  }
}

export const dbStore = new FileDatabase();
