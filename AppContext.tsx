import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, Product, CartItem, Order, ShippingDetails, OrderStatus } from "../types";

interface AppContextType {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  products: Product[];
  orders: Order[];
  currentView: string;
  selectedProduct: Product | null;
  searchQuery: string;
  categoryFilter: string;
  loading: boolean;
  error: string | null;
  
  setView: (view: string) => void;
  setSelectedProduct: (product: Product | null) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, isAdminRole: boolean) => Promise<boolean>;
  logout: () => void;
  
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  
  fetchProducts: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  submitOrder: (shipping: ShippingDetails) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<boolean>;
  addProduct: (prod: Omit<Product, "id">) => Promise<boolean>;
  editProduct: (id: string, updates: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentView, setCurrentViewState] = useState<string>("home");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Custom router function that resets search on change, or preserves state neatly
  const setView = (view: string) => {
    setCurrentViewState(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- Sync Auth & Cart on Mount from LocalStorage ---
  useEffect(() => {
    const savedToken = localStorage.getItem("ecom_token");
    const savedUser = localStorage.getItem("ecom_user");
    const savedCart = localStorage.getItem("ecom_cart");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // --- Save Cart Changes to LocalStorage ---
  useEffect(() => {
    localStorage.setItem("ecom_cart", JSON.stringify(cart));
  }, [cart]);

  // --- Fetch Products from API ---
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/products");
      if (!resp.ok) throw new Error("Could not retrieve catalog listings.");
      const data = await resp.json();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  }, []);

  // --- Fetch Orders from API ---
  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/orders", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!resp.ok) throw new Error("Failed to receive secure order profiles.");
      const data = await resp.json();
      // Sort orders by most recent
      data.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Load products catalog initially
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Load orders only when a user session starts
  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [token, fetchOrders]);

  // --- Auth Functions ---
  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Login attempt failed.");
      }

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("ecom_token", data.token);
      localStorage.setItem("ecom_user", JSON.stringify(data.user));
      setView("home");
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, isAdminRole: boolean): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: isAdminRole ? "admin" : "user" })
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Registration attempt failed.");
      }

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("ecom_token", data.token);
      localStorage.setItem("ecom_user", JSON.stringify(data.user));
      setView("home");
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setCart([]);
    localStorage.removeItem("ecom_token");
    localStorage.removeItem("ecom_user");
    localStorage.removeItem("ecom_cart");
    setView("home");
  };

  // --- Cart Management ---
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex((item) => item.productId === product.id);
      if (existingIdx > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIdx].quantity + quantity;
        // Cap quantity at product stock limits
        updated[existingIdx].quantity = Math.min(newQty, product.stock);
        return updated;
      }
      return [...prevCart, { productId: product.id, product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) => {
      const item = prevCart.find((i) => i.productId === productId);
      if (!item) return prevCart;
      const stockLimit = item.product.stock;
      return prevCart.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(quantity, stockLimit) } : item
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  // --- Secure Order Management & API ---
  const submitOrder = async (shippingDetails: ShippingDetails): Promise<boolean> => {
    if (!token) {
      setError("Please sign in to complete checkout.");
      setView("auth");
      return false;
    }
    setLoading(true);
    setError(null);
    try {
      const orderItems = cart.map((i) => ({
        id: i.productId,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity
      }));

      const resp = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: orderItems,
          totalAmount: getCartTotal(),
          shippingDetails
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Failed to process shopping checkout order.");
      }

      clearCart();
      fetchProducts(); // Refresh stocks list
      await fetchOrders();
      setView("orders");
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // --- Admin Utilities & Controls ---
  const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<boolean> => {
    if (!token) return false;
    try {
      const resp = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!resp.ok) {
        const data = await resp.json();
        throw new Error(data.error || "Order updates rejected by platform database.");
      }
      await fetchOrders();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const addProduct = async (prod: Omit<Product, "id">): Promise<boolean> => {
    if (!token) return false;
    try {
      const resp = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(prod)
      });
      if (!resp.ok) {
        const data = await resp.json();
        throw new Error(data.error || "Catalogue entry rejected.");
      }
      await fetchProducts();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const editProduct = async (id: string, updates: Partial<Product>): Promise<boolean> => {
    if (!token) return false;
    try {
      const resp = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      if (!resp.ok) {
        const data = await resp.json();
        throw new Error(data.error || "Catalogue edits rejected.");
      }
      await fetchProducts();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    if (!token) return false;
    try {
      const resp = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!resp.ok) {
        const data = await resp.json();
        throw new Error(data.error || "Catalogue deletion failed.");
      }
      await fetchProducts();
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        cart,
        products,
        orders,
        currentView,
        selectedProduct,
        searchQuery,
        categoryFilter,
        loading,
        error,
        setView,
        setSelectedProduct,
        setSearchQuery,
        setCategoryFilter,
        login,
        register,
        logout,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        getCartTotal,
        fetchProducts,
        fetchOrders,
        submitOrder,
        updateOrderStatus,
        addProduct,
        editProduct,
        deleteProduct
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be accessed strictly within an AppProvider.");
  }
  return context;
};
