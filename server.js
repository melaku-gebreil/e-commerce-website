import express from "express";
import path from "path";
import mongoose from "mongoose";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// --- MONGODB CONNECTION ---
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://melakugebriel3_db_user:03mUhMwxeHexO8nK@cluster0.aicqcig.mongodb.net/";

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- MONGOOSE SCHEMAS & MODELS ---

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  name: { type: String, required: true },
  isAdmin: { type: Boolean, default: false }
});
const User = mongoose.model("User", userSchema);

// Product Schema
const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  date: { type: String, default: () => new Date().toISOString().split("T")[0] }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema],
  stock: { type: Number, required: true }
});
const Product = mongoose.model("Product", productSchema);

// Order Schema
const orderItemSchema = new mongoose.Schema({
  id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customerName: { type: String, required: true },
  items: [orderItemSchema],
  shippingAddress: { type: mongoose.Schema.Types.Mixed, required: true },
  paymentMethod: { type: String, default: "Credit Card" },
  itemsPrice: { type: Number, required: true },
  taxPrice: { type: Number, required: true },
  shippingPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  isPaid: { type: Boolean, default: true },
  paidAt: { type: String, default: () => new Date().toISOString() },
  status: { type: String, default: "Pending" },
  createdAt: { type: String, default: () => new Date().toISOString() }
});
const Order = mongoose.model("Order", orderSchema);

// --- INITIAL DATA SEEDING ---
async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.insertMany([
        { email: "admin@store.com", name: "Admin Manager", isAdmin: true },
        { email: "user@store.com", name: "Valued Customer", isAdmin: false }
      ]);
      console.log("Default users seeded.");
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany([
        {
          name: "AeroSound Max ANC",
          description: "Experience absolute silence and pure high-fidelity audio with active hybrid noise cancelling, 40-hour battery life, and ultra-comfortable memory foam earcups.",
          price: 299.99,
          image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
          category: "Tech",
          rating: 4.8,
          numReviews: 2,
          reviews: [
            { name: "David K.", rating: 5, comment: "Absolute game changer. The ANC block out everything on my flights!", date: "2026-06-15" },
            { name: "Sarah L.", rating: 4, comment: "Amazing soundstage, but the clamping force is slightly tight.", date: "2026-06-20" }
          ],
          stock: 12
        },
        {
          name: "Kinesis Tactile Keyboard",
          description: "Premium tenkeyless hot-swappable mechanical keyboard featuring bespoke tactile orange switches, a solid CNC aluminum housing, and customizable cream backlight.",
          price: 149.50,
          image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
          category: "Tech",
          rating: 4.9,
          numReviews: 1,
          reviews: [
            { name: "Alex R.", rating: 5, comment: "Best typing experience of my life. Sounds like rain.", date: "2026-06-25" }
          ],
          stock: 8
        },
        {
          name: "Lumina Smart Desk Lamp",
          description: "Minimalist desktop LED lamp featuring gesture-controlled dimming, dynamic color temperature matching, and an elegant brushed brass base.",
          price: 89.00,
          image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
          category: "Home",
          rating: 4.5,
          numReviews: 1,
          reviews: [
            { name: "Liam G.", rating: 4, comment: "Looks incredibly clean on my desk. Dynamic lighting works great.", date: "2026-06-18" }
          ],
          stock: 20
        },
        {
          name: "Terra Merino Wool Hoodie",
          description: "A premium everyday mid-layer tailored from 100% fine New Zealand merino wool. Insulating, moisture-wicking, naturally odor-resistant, and entirely biodegradable.",
          price: 110.00,
          image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80",
          category: "Apparel",
          rating: 4.7,
          numReviews: 1,
          reviews: [
            { name: "Sophia W.", rating: 5, comment: "Unbelievably soft and fits like a glove. Highly recommend.", date: "2026-06-24" }
          ],
          stock: 15
        },
        {
          name: "Solitude Ceramic Incense Burner",
          description: "Artisan-crafted ceramic incense holder designed to facilitate calming smoke cascades. Finished in a textured charcoal glaze with real gold accents.",
          price: 35.00,
          image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80",
          category: "Wellness",
          rating: 4.6,
          numReviews: 1,
          reviews: [
            { name: "Emma H.", rating: 4.6, comment: "Creates a beautiful calming cascade. Very high quality ceramic.", date: "2026-06-10" }
          ],
          stock: 35
        },
        {
          name: "HydroCore Insulated Flask",
          description: "Double-walled, vacuum-insulated stainless steel hydration flask that keeps drinks freezing cold for 24 hours or steaming hot for 12. Slip-resistant powder finish.",
          price: 45.00,
          image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
          category: "Wellness",
          rating: 4.7,
          numReviews: 1,
          reviews: [
            { name: "Marcus T.", rating: 5, comment: "Keeps ice intact even in my hot car. Rugged and beautiful.", date: "2026-06-26" }
          ],
          stock: 50
        },
        {
          name: "Apex Ergonomic Task Chair",
          description: "Fully adaptive home office chair designed with a flexible self-adjusting lumbar support mesh, multi-directional 4D armrests, and synchro-tilt mechanism.",
          price: 349.99,
          image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&auto=format&fit=crop&q=80",
          category: "Home",
          rating: 4.8,
          numReviews: 1,
          reviews: [
            { name: "Julian B.", rating: 5, comment: "Saved my back during long coding sessions. Highly adjustable.", date: "2026-06-21" }
          ],
          stock: 5
        },
        {
          name: "RFID Minimalist Leather Wallet",
          description: "Slim RFID-blocking credit card sleeve hand-stitched from full-grain vegetable-tanned Italian leather. Holds up to 8 cards and folded banknotes effortlessly.",
          price: 55.00,
          image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80",
          category: "Apparel",
          rating: 4.9,
          numReviews: 2,
          reviews: [
            { name: "Tyler C.", rating: 5, comment: "Extremely slim and smells premium. Exceeded expectations.", date: "2026-06-11" },
            { name: "Rachel M.", rating: 5, comment: "Stitching is exquisite. Fits in my front pocket perfectly.", date: "2026-06-14" }
          ],
          stock: 25
        }
      ]);
      console.log("Default products seeded.");
    }
  } catch (err) {
    console.error("Data seeding error:", err);
  }
}
seedDatabase();

// Authentication middleware using self-contained Bearer token strategy
const authenticateUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No credentials provided. Please sign in." });
  }

  const userId = authHeader.split(" ")[1];
  
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: "Invalid session format. Please sign in again." });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid user session. Please sign in again." });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: "Server error during authentication." });
  }
};

const adminOnly = (req, res, next) => {
  const user = req.user;
  if (!user || !user.isAdmin) {
    return res.status(403).json({ message: "Access denied. Administrator privileges required." });
  }
  next();
};

// --- AUTH API ROUTES ---

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required." });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "User not found." });
    }

    return res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
      token: user._id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register
app.post("/api/auth/register", async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) {
    return res.status(400).json({ message: "Email and Name are required." });
  }

  try {
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    const newUser = new User({
      email: email.toLowerCase(),
      name,
      isAdmin: false
    });

    await newUser.save();

    return res.json({
      id: newUser._id,
      email: newUser.email,
      name: newUser.name,
      isAdmin: newUser.isAdmin,
      token: newUser._id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- PRODUCT API ROUTES ---

// Get all products (with search, category, and sorting support)
app.get("/api/products", async (req, res) => {
  const { search, category, sort } = req.query;
  let query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }

  if (category && category !== "All") {
    query.category = category;
  }

  try {
    let productsQuery = Product.find(query);

    if (sort) {
      if (sort === "price-low") productsQuery = productsQuery.sort({ price: 1 });
      else if (sort === "price-high") productsQuery = productsQuery.sort({ price: -1 });
      else if (sort === "rating") productsQuery = productsQuery.sort({ rating: -1 });
    }

    const products = await productsQuery.exec();
    
    // Format _id to id mapping for frontend consistency
    const formattedProducts = products.map(p => ({ ...p.toObject(), id: p._id }));
    res.json(formattedProducts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single product
app.get("/api/products/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ ...product.toObject(), id: product._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add Review to a product
app.post("/api/products/:id/reviews", authenticateUser, async (req, res) => {
  const { rating, comment } = req.body;
  const user = req.user;

  if (!rating || !comment) {
    return res.status(400).json({ message: "Rating and Comment are required." });
  }

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const newReview = {
      name: user.name,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split("T")[0]
    };

    product.reviews.unshift(newReview);
    product.numReviews = product.reviews.length;
    product.rating = parseFloat(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    );

    await product.save();
    res.json({ ...product.toObject(), id: product._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create product (Admin Only)
app.post("/api/products", authenticateUser, adminOnly, async (req, res) => {
  const { name, description, price, image, category, stock } = req.body;

  if (!name || !description || !price || !category || stock === undefined) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const newProduct = new Product({
      name,
      description,
      price: parseFloat(price),
      image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      category,
      stock: parseInt(stock)
    });

    await newProduct.save();
    res.status(201).json({ ...newProduct.toObject(), id: newProduct._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product (Admin Only)
app.put("/api/products/:id", authenticateUser, adminOnly, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }

  const { name, description, price, image, category, stock } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = parseFloat(price);
    if (image !== undefined) product.image = image;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = parseInt(stock);

    await product.save();
    res.json({ ...product.toObject(), id: product._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product (Admin Only)
app.delete("/api/products/:id", authenticateUser, adminOnly, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- ORDER API ROUTES ---

// Create Order
app.post("/api/orders", authenticateUser, async (req, res) => {
  const { items, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;
  const user = req.user;

  if (!items || items.length === 0 || !shippingAddress) {
    return res.status(400).json({ message: "Cart items and shipping details are required." });
  }

  try {
    // Validate stock levels before changing anything
    for (const item of items) {
      const product = await Product.findById(item.id);
      if (!product) {
        return res.status(400).json({ message: `Product ${item.name} not found.` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${item.name}. Only ${product.stock} available.` });
      }
    }

    // Decrement stock levels
    for (const item of items) {
      await Product.findByIdAndUpdate(item.id, { $inc: { stock: -item.quantity } });
    }

    // Construct new order
    const newOrder = new Order({
      userId: user._id,
      customerName: user.name,
      items,
      shippingAddress,
      paymentMethod: paymentMethod || "Credit Card",
      itemsPrice: parseFloat(itemsPrice),
      taxPrice: parseFloat(taxPrice),
      shippingPrice: parseFloat(shippingPrice),
      totalPrice: parseFloat(totalPrice)
    });

    await newOrder.save();
    res.status(201).json({ ...newOrder.toObject(), id: newOrder._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my orders
app.get("/api/orders/my", authenticateUser, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const formattedOrders = orders.map(o => ({ ...o.toObject(), id: o._id }));
    res.json(formattedOrders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin Get All Orders (Admin Only)
app.get("/api/orders", authenticateUser, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    const formattedOrders = orders.map(o => ({ ...o.toObject(), id: o._id }));
    res.json(formattedOrders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin Update Order Status (Admin Only)
app.put("/api/orders/:id/status", authenticateUser, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ message: "Status is required." });
  }

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid order ID format" });
  }

  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    order.status = status;
    await order.save();

    res.json({ ...order.toObject(), id: order._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- ADMIN ANALYTICS ---
app.get("/api/admin/stats", authenticateUser, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find({});
    const productsCount = await Product.countDocuments();
    const usersCount = await User.countDocuments();

    const totalSales = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const completedOrders = orders.filter((o) => o.status === "Delivered").length;
    const pendingOrders = orders.filter((o) => o.status === "Pending" || o.status === "Processing").length;

    // Category sales breakdown
    const categorySalesMap = {};
    for (const o of orders) {
      if (o.status !== "Cancelled") {
        for (const item of o.items) {
          const prod = await Product.findById(item.id);
          const cat = prod ? prod.category : "Uncategorized";
          categorySalesMap[cat] = (categorySalesMap[cat] || 0) + item.price * item.quantity;
        }
      }
    }

    const categoryBreakdown = Object.entries(categorySalesMap).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));

    res.json({
      totalSales: parseFloat(totalSales.toFixed(2)),
      ordersCount: orders.length,
      productsCount,
      usersCount,
      completedOrders,
      pendingOrders,
      categoryBreakdown
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// --- LAZY INITIALIZED AI CHAT ASSISTANT (GEMINI) ---
let aiClient = null;

function getAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined in Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ message: "Invalid chat history payload" });
  }

  try {
    // Load the current live products catalog from MongoDB
    const products = await Product.find({});
    const catalogContext = products
      .map(
        (p) =>
          `- ID: ${p._id} | Name: ${p.name} | Category: ${p.category} | Price: $${p.price} | Stock: ${p.stock} | Rating: ${p.rating}/5 | Description: ${p.description}`
      )
      .join("\n");

    const ai = getAI();

    // Prepare system instructions for e-commerce shopping consultant
    const systemInstruction = `You are a warm, witty, and extremely knowledgeable AI Shopping Consultant for our luxury minimalist e-commerce store.
Your goal is to guide the customer to discover the perfect products, answer detailed specifications questions, explain materials or benefits, and create a highly conversational experience.

CRITICAL RULES:
1. You MUST only recommend and reference products that exist in our active catalog below. Do not make up fake products.
2. At the very end of your response, if you recommend one or more products, you MUST append a JSON block in the exact following format so the frontend can render clickable product cards:
   [RECOMMENDATIONS: ["prod_1", "prod_2"]]
   Only include IDs of actual products in the catalog that are relevant to their request.
3. Keep your tone professional, tailored, elegant, yet engaging. Use structured paragraphs, bullet points, or lists when explaining features.

OUR ACTIVE PRODUCT CATALOG:
${catalogContext}
`;

    const formattedContents = messages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });

    const aiText = response.text || "I apologize, but I am unable to generate a response at this moment.";

    // Parse product recommendations from the response text
    let recommendedIds = [];
    const recRegex = /\[RECOMMENDATIONS:\s*(\[[^\]]*\])\]/;
    const match = aiText.match(recRegex);
    let cleanText = aiText;

    if (match) {
      try {
        recommendedIds = JSON.parse(match[1]);
        cleanText = aiText.replace(recRegex, "").trim();
      } catch (e) {
        console.error("Failed to parse recommendations JSON", e);
      }
    }

    // Fetch product objects matching the recommended IDs
    const validIds = recommendedIds.filter(id => mongoose.Types.ObjectId.isValid(id));
    const recommendedProductsDb = await Product.find({ _id: { $in: validIds } });
    const recommendedProducts = recommendedProductsDb.map(p => ({ ...p.toObject(), id: p._id }));

    res.json({
      content: cleanText,
      recommendedProducts
    });
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    res.status(500).json({
      message: error.message || "An error occurred with the AI Shopping Assistant.",
      isKeyMissing: !process.env.GEMINI_API_KEY
    });
  }
});


// --- VITE MIDDLEWARE OR STATIC FILE SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Vite dev server middleware launching...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled production assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-Commerce Store server running on http://localhost:${PORT}`);
  });
}

startServer();