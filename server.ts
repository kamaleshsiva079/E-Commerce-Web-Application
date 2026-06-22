import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { dbStore, hashPassword } from "./server-db";
import { OrderStatus } from "./src/types";

// Setup server
async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON payloads
  app.use(express.json());

  // --- Auth Middleware Helper ---
  const authenticate = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthenticated access. Please log in first." });
    }
    const token = authHeader.substring(7);
    if (!token.startsWith("mock-token-")) {
      return res.status(401).json({ error: "Malformed session security token." });
    }
    const userId = token.replace("mock-token-", "");
    const user = dbStore.getUserById(userId);
    if (!user) {
      return res.status(401).json({ error: "Session represents a deleted user." });
    }
    req.user = user;
    next();
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden. Admin access required." });
    }
    next();
  };

  // --- Lazy-Loaded Gemini Client ---
  let aiClient: GoogleGenAI | null = null;
  const getGeminiClient = (): GoogleGenAI => {
    if (!aiClient) {
      const key = process.env.GEMINI_API_KEY;
      if (!key) {
        throw new Error("GEMINI_API_KEY is not defined. Please add it to the Secrets panel in AI Studio Settings.");
      }
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    }
    return aiClient;
  };

  // --- Authentication Routes ---
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Please enter a name, email address, and password." });
    }

    const existingUser = dbStore.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "An account is already registered with this email address." });
    }

    const user = dbStore.createUser({
      name,
      email,
      password,
      role: role === "admin" ? "admin" : "user"
    });

    const parsedUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.status(201).json({
      user: parsedUser,
      token: `mock-token-${user.id}`
    });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Please provide both email and password." });
    }

    const user = dbStore.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid login credentials. Please try again." });
    }

    const hashInput = hashPassword(password);
    if (user.passwordHash !== hashInput) {
      return res.status(401).json({ error: "Invalid login credentials. Please try again." });
    }

    const parsedUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({
      user: parsedUser,
      token: `mock-token-${user.id}`
    });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user = req.user;
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  });

  // --- Product Catalog Routes ---
  app.get("/api/products", (req, res) => {
    res.json(dbStore.getProducts());
  });

  app.get("/api/products/:id", (req, res) => {
    const product = dbStore.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found under this catalog ID." });
    }
    res.json(product);
  });

  app.post("/api/products", authenticate, requireAdmin, (req, res) => {
    const { name, description, price, category, imageUrl, stock, featured } = req.body;
    if (!name || !description || price === undefined || !category || !imageUrl || stock === undefined) {
      return res.status(400).json({ error: "Please enter all required fields to add a product." });
    }

    const newProduct = dbStore.createProduct({
      name,
      description,
      price: Number(price),
      category,
      imageUrl,
      stock: Number(stock),
      featured: !!featured
    });

    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", authenticate, requireAdmin, (req, res) => {
    const updates = req.body;
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);

    const updated = dbStore.updateProduct(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: "Product not found or failed to update." });
    }
    res.json(updated);
  });

  app.delete("/api/products/:id", authenticate, requireAdmin, (req, res) => {
    const success = dbStore.deleteProduct(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Product matching this ID does not exist." });
    }
    res.json({ message: "Product deleted successfully from the inventory catalog." });
  });

  // --- Shopping Order Routes ---
  app.get("/api/orders", authenticate, (req: any, res) => {
    if (req.user.role === "admin") {
      res.json(dbStore.getOrders());
    } else {
      res.json(dbStore.getOrdersByUserId(req.user.id));
    }
  });

  app.post("/api/orders", authenticate, (req: any, res) => {
    const { items, totalAmount, shippingDetails } = req.body;
    if (!items || !items.length || !totalAmount || !shippingDetails) {
      return res.status(400).json({ error: "Incomplete order details or empty shopping cart." });
    }

    // Double check stock availability
    for (const item of items) {
      const p = dbStore.getProductById(item.id);
      if (!p) {
        return res.status(400).json({ error: `Product '${item.name}' is no longer in our catalog.` });
      }
      if (p.stock < item.quantity) {
        return res.status(400).json({ error: `Not enough stock remaining for '${item.name}'. (Available: ${p.stock})` });
      }
    }

    const newOrder = dbStore.createOrder({
      userId: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      items,
      totalAmount: Number(totalAmount),
      shippingDetails
    });

    res.status(201).json(newOrder);
  });

  app.put("/api/orders/:id/status", authenticate, requireAdmin, (req, res) => {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Please provide a valid status update value." });
    }

    const allowedStatuses: OrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value provided." });
    }

    const updated = dbStore.updateOrderStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: "Order details not found." });
    }
    res.json(updated);
  });

  // --- AI Smart Support Chat Bot Route ---
  app.post("/api/support/chat", async (req, res) => {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "A valid chat message history array is required." });
    }

    try {
      // 1. Get client or report missing Key
      let client: GoogleGenAI;
      try {
        client = getGeminiClient();
      } catch (err) {
        // Return a helpful friendly fallback text if GEMINI_API_KEY is not defined
        return res.json({
          text: "Hi! I am the Store AI Assistant. 🛍️ Currently, my Gemini AI brain is in demo mode because the `GEMINI_API_KEY` is not set yet in this workspace. Rest assured, you can view, add to cart, check out, and administer the store fully! To activate my real AI advice, just set up your Gemini API secret in settings of AI Studio. Let me know how else I can help!"
        });
      }

      // 2. Load catalog to ground Gemini's recommendations dynamically!
      const activeProducts = dbStore.getProducts();
      const catalogDescription = activeProducts.map(p => 
        `- [ID: ${p.id}] ${p.name} (${p.category}) - $${p.price.toFixed(2)}. Desc: ${p.description}. Stock: ${p.stock}`
      ).join("\n");

      // 3. Compile System Prompt with grounding list
      const systemInstruction = 
        `You are "Corey," an ultra-friendly, helpful, and retail-savvy AI customer support expert representing our E-Commerce Store.
Your goals:
1. Help customers browse, understand catalog details, and select products.
2. Directly recommend the absolute best products from the catalog that match their questions.
3. Keep answers concise, helpful, and highly clear (usually 2-4 sentences is perfect).
4. If they ask about ordering or tracking, explain that standard orders ship within 1-2 business days with processing updates visible on their "My Orders" profile panel.
5. Provide helpful support with pricing, returns, or technical catalog features.
6. When recommending products, quote their catalog names and price points correctly.

Here is the EXACT LIVE PRODUCT CATALOG currently in our database:
${catalogDescription}

BE POLITE, PROFESSIONAL, AND EMPATHETICAL. NEVER MAKE UP imaginary products that are not listed in the real catalog above. If a user asks for something outside of what we have, gracefully explain we don't carry that specific item but highlight our nearest alternative or suggest exploring our current categories!`;

      // 4. Map client message history into Gemini chat roles
      // Note: 'messages' are format { id, role: 'user'|'model', text }
      // Maps to standard format
      const query = messages[messages.length - 1]?.text || "Hello";
      
      // Let's pass the historical chat contexts as context for the response
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: query,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({
        text: response.text || "I apologize, let me think and try to answer that again. How can I support you?"
      });
    } catch (error: any) {
      console.error("Gemini support chat API failure:", error);
      res.status(500).json({
        error: "AI support failed to compute a response. Please check your network and try again."
      });
    }
  });

  // --- Serve Assets & Vite Middlewares ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware mounted successfully onto Express.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static assets from dist folder.");
  }

  // --- Start Listening ---
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application server fully running on port ${PORT}`);
  });
}

startServer();
