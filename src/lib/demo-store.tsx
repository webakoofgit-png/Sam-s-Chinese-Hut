import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const dumBiryani = "/food/chicken-dum-biryani.jpg";
const friedRice = "/food/chicken-fried-rice.jpg";
const manchurian = "/food/veg-manchurian.jpg";
const wokNoodles = "/food/wok-noodles-hero.jpg";

const STORAGE_KEY = "sams-chinese-hut-demo-v1";

export type OrderStatus =
  | "New Orders"
  | "Accepted"
  | "Preparing"
  | "Ready for Pickup"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type DemoRole = "customer" | "admin" | "franchise";
export type Portion = "Half" | "Full";

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  veg: boolean;
  regularPrice: number;
  price: number;
  description: string;
  image: string;
  available: boolean;
  spicy: "Mild" | "Medium" | "Hot";
}

export interface Outlet {
  id: string;
  name: string;
  area: string;
  pincodes: string[];
  isOpen: boolean;
  eta: string;
  rating: string;
  menuProductIds: string[];
  openingHours: string;
  disabledProductIds?: string[];
}

export interface CartLine {
  productId: string;
  portion: Portion;
  quantity: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  portion: Portion;
  quantity: number;
  price: number;
  image: string;
}

export interface DemoOrder {
  id: string;
  customerId?: string;
  updatedAt?: string;
  trackingId: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  outletId: string;
  items: OrderLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentStatus: "Demo paid" | "Failed" | "Refunded";
  createdAt: string;
}

export interface DemoCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  spend: number;
  addresses?: string[];
}

export interface DemoCoupon {
  code: string;
  title: string;
  description: string;
  discount: number;
  kind: "percent" | "fixed" | "delivery";
  active: boolean;
}

export interface DemoEnquiry {
  id: string;
  kind: "Customer" | "Franchise";
  name: string;
  contact: string;
  message: string;
  createdAt: string;
}

export interface DemoData {
  products: FoodItem[];
  outlets: Outlet[];
  orders: DemoOrder[];
  customers: DemoCustomer[];
  coupons: DemoCoupon[];
  enquiries: DemoEnquiry[];
  banners: { id: string; title: string; subtitle: string; active: boolean }[];
  categories?: { id: string; name: string }[];
  roles?: { id: string; name: string; permissions: string }[];
  settings?: { supportEmail: string; deliveryFee: number; notice: string };
  failedPayments?: { id: string; outletId: string; total: number; createdAt: string }[];
  resolvedEnquiries?: string[];
}

export interface DemoUser {
  role: DemoRole;
  name: string;
  outletId?: string;
  customerId?: string;
  phone?: string;
  addresses?: string[];
}

export interface OrderInput {
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  couponCode: string;
}

export type CreateOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

const productsSeed: FoodItem[] = [
  {
    id: "chicken-hakka-noodles",
    name: "Chicken Hakka Noodles",
    category: "Chinese",
    veg: false,
    regularPrice: 249,
    price: 219,
    description: "Wok-tossed noodles, tender chicken, spring onion and house soy.",
    image: wokNoodles,
    available: true,
    spicy: "Medium",
  },
  {
    id: "veg-schezwan-noodles",
    name: "Veg Schezwan Noodles",
    category: "Chinese",
    veg: true,
    regularPrice: 199,
    price: 179,
    description: "Crisp vegetables, spring onion and our punchy Schezwan sauce.",
    image: "/food/veg-schezwan-noodles.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "chicken-fried-rice",
    name: "Chicken Fried Rice",
    category: "Chinese",
    veg: false,
    regularPrice: 249,
    price: 219,
    description: "Smoky wok-fried rice with chicken, egg and garden vegetables.",
    image: friedRice,
    available: true,
    spicy: "Mild",
  },
  {
    id: "veg-manchurian",
    name: "Veg Manchurian",
    category: "Chinese",
    veg: true,
    regularPrice: 219,
    price: 189,
    description: "Golden vegetable dumplings tossed in a glossy garlic sauce.",
    image: manchurian,
    available: true,
    spicy: "Medium",
  },
  {
    id: "chicken-manchurian",
    name: "Chicken Manchurian",
    category: "Chinese",
    veg: false,
    regularPrice: 289,
    price: 259,
    description: "Juicy chicken bites in our signature ginger-chilli glaze.",
    image: "/food/chicken-manchurian.jpg",
    available: true,
    spicy: "Medium",
  },
  {
    id: "chicken-dum-biryani",
    name: "Chicken Dum Biryani",
    category: "Biryani",
    veg: false,
    regularPrice: 329,
    price: 289,
    description: "Fragrant basmati, slow-cooked chicken, saffron and mint.",
    image: dumBiryani,
    available: true,
    spicy: "Medium",
  },
  {
    id: "veg-biryani",
    name: "Veg Biryani",
    category: "Biryani",
    veg: true,
    regularPrice: 259,
    price: 229,
    description: "Layered basmati, seasonal vegetables and warm whole spices.",
    image: "/food/veg-biryani.jpg",
    available: true,
    spicy: "Mild",
  },
  {
    id: "egg-biryani",
    name: "Egg Biryani",
    category: "Biryani",
    veg: false,
    regularPrice: 279,
    price: 249,
    description: "Dum-cooked rice with masala eggs, caramelized onion and mint.",
    image: "/food/egg-biryani.jpg",
    available: true,
    spicy: "Medium",
  },
  {
    id: "prawn-hakka-noodles",
    name: "Prawn Hakka Noodles",
    category: "Chinese",
    veg: false,
    regularPrice: 319,
    price: 289,
    description: "Wok-seared noodles with prawns, peppers and garlic chives.",
    image: "/food/prawn-hakka-noodles.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "chilli-chicken-dry",
    name: "Chilli Chicken Dry",
    category: "Chinese",
    veg: false,
    regularPrice: 299,
    price: 269,
    description: "Crisp chicken, green chilli, onion and a bright soy finish.",
    image: "/food/chilli-chicken-dry.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "dragon-chicken",
    name: "Dragon Chicken",
    category: "Chinese",
    veg: false,
    regularPrice: 319,
    price: 289,
    description: "Crispy chicken, toasted cashew and a sweet-heat chilli glaze.",
    image: "/food/dragon-chicken.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "paneer-chilli",
    name: "Paneer Chilli",
    category: "Chinese",
    veg: true,
    regularPrice: 259,
    price: 229,
    description: "Soft paneer, crisp peppers and fresh green chilli.",
    image: "/food/paneer-chilli.jpg",
    available: true,
    spicy: "Medium",
  },
  {
    id: "veg-spring-rolls",
    name: "Crispy Spring Rolls",
    category: "Chinese",
    veg: true,
    regularPrice: 179,
    price: 159,
    description: "Golden pastry rolls with cabbage, carrot and a chilli dip.",
    image: "/food/veg-spring-rolls.jpg",
    available: true,
    spicy: "Mild",
  },
  {
    id: "veg-fried-rice",
    name: "Veg Fried Rice",
    category: "Chinese",
    veg: true,
    regularPrice: 199,
    price: 179,
    description: "Light wok-fried rice with seasonal vegetables and spring onion.",
    image: "/food/veg-fried-rice.jpg",
    available: true,
    spicy: "Mild",
  },
  {
    id: "egg-fried-rice",
    name: "Egg Fried Rice",
    category: "Chinese",
    veg: false,
    regularPrice: 219,
    price: 199,
    description: "Fluffy rice, soft-scrambled egg and a touch of white pepper.",
    image: "/food/egg-fried-rice.jpg",
    available: true,
    spicy: "Mild",
  },
  {
    id: "chicken-schezwan-rice",
    name: "Chicken Schezwan Rice",
    category: "Chinese",
    veg: false,
    regularPrice: 269,
    price: 239,
    description: "Bold Schezwan rice with chicken, peppers and spring onion.",
    image: "/food/chicken-schezwan-rice.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "triple-schezwan-rice",
    name: "Triple Schezwan Rice",
    category: "Chinese",
    veg: false,
    regularPrice: 329,
    price: 299,
    description: "Rice, noodles and spicy gravy with a generous wok finish.",
    image: "/food/triple-schezwan-rice.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "chicken-lollipop",
    name: "Chicken Lollipop",
    category: "Chinese",
    veg: false,
    regularPrice: 309,
    price: 279,
    description: "Crisp, tender chicken with a red chilli-garlic coating.",
    image: "/food/chicken-lollipop.jpg",
    available: true,
    spicy: "Hot",
  },
  {
    id: "mutton-dum-biryani",
    name: "Mutton Dum Biryani",
    category: "Biryani",
    veg: false,
    regularPrice: 389,
    price: 349,
    description: "Slow-cooked mutton, long-grain rice and fragrant dum spices.",
    image: "/food/mutton-dum-biryani.jpg",
    available: true,
    spicy: "Medium",
  },
  {
    id: "paneer-biryani",
    name: "Paneer Biryani",
    category: "Biryani",
    veg: true,
    regularPrice: 289,
    price: 259,
    description: "Soft paneer, saffron rice, mint and house-made biryani masala.",
    image: "/food/paneer-biryani.jpg",
    available: true,
    spicy: "Mild",
  },
];

const outletSeeds = [
  {
    id: "hadapsar",
    name: "Hadapsar",
    area: "Hadapsar, Pune",
    pincodes: ["411028", "411013"],
    eta: "28–35 min",
    rating: "4.8",
    openingHours: "11:00 am – 11:00 pm",
  },
  {
    id: "wakad",
    name: "Wakad",
    area: "Wakad, Pune",
    pincodes: ["411057", "411033"],
    eta: "25–32 min",
    rating: "4.7",
    openingHours: "11:00 am – 11:00 pm",
  },
  {
    id: "kothrud",
    name: "Kothrud",
    area: "Kothrud, Pune",
    pincodes: ["411038", "411029"],
    eta: "30–38 min",
    rating: "4.8",
    openingHours: "11:00 am – 11:00 pm",
  },
  {
    id: "baner",
    name: "Baner",
    area: "Baner, Pune",
    pincodes: ["411045", "411021"],
    eta: "22–30 min",
    rating: "4.9",
    openingHours: "11:00 am – 11:00 pm",
  },
  {
    id: "loni-kalbhor",
    name: "Loni Kalbhor",
    area: "Loni Kalbhor, Pune",
    pincodes: ["412201", "412202"],
    eta: "35–45 min",
    rating: "4.6",
    openingHours: "11:00 am – 10:30 pm",
  },
];

const customerNames = [
  "Aarav Patil",
  "Anaya Joshi",
  "Vihaan Kulkarni",
  "Ira Deshmukh",
  "Reyansh Shah",
  "Saanvi Pawar",
  "Aditya More",
  "Aadhya Kulkarni",
  "Arjun Jadhav",
  "Myra Bhosale",
  "Vivaan Chavan",
  "Kiara Nair",
  "Atharv Shinde",
  "Sara Mehta",
  "Ishaan Kale",
  "Diya Kulkarni",
  "Kabir Singh",
  "Riya Joshi",
  "Neil Patil",
  "Tara Deshmukh",
  "Rohan Gupte",
  "Mira Apte",
  "Omkar Borkar",
  "Anika Rao",
  "Yash Wagh",
  "Nisha Kamat",
  "Siddharth Jain",
  "Pooja Kulkarni",
  "Kunal Salunke",
  "Aditi Sane",
  "Dhruv Bhave",
  "Meera Nair",
  "Samarth Pawar",
  "Nandini Shah",
  "Rudra Jagtap",
  "Ishita Joshi",
  "Ayaan Khan",
  "Avni Desai",
  "Pranav More",
  "Sia Gokhale",
  "Tanay Kulkarni",
  "Rhea Malhotra",
  "Vedant Shinde",
  "Kavya Patil",
  "Soham Kale",
  "Anvi Bhandari",
  "Parth Joshi",
  "Jiya Mehta",
  "Arnav Pawar",
  "Mahi Sutar",
];

export const initialOrderStatuses: OrderStatus[] = [
  "New Orders",
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export function createSeedData(): DemoData {
  const products = productsSeed.map((product) => ({ ...product }));
  const outlets: Outlet[] = outletSeeds.map((outlet, index) => ({
    ...outlet,
    isOpen: true,
    menuProductIds: products
      .filter((_, productIndex) => !index || productIndex !== 19 - index)
      .map((product) => product.id),
  }));
  const customers = customerNames.map((name, index) => ({
    id: `customer-${String(index + 1).padStart(3, "0")}`,
    name,
    email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
    phone: `+91 98${String(10000000 + index * 137).slice(0, 8)}`,
    orders: 1 + ((index * 7) % 18),
    spend: 680 + ((index * 479) % 9800),
  }));
  const orders = Array.from({ length: 100 }, (_, index) => {
    const customer = customers[index % customers.length];
    const outlet = outlets[index % outlets.length];
    const product = products.find(
      (item) => item.id === outlet?.menuProductIds[(index * 7) % outlet.menuProductIds.length],
    );
    const status = initialOrderStatuses[(index * 3) % initialOrderStatuses.length] ?? "Delivered";
    const quantity = 1 + (index % 3);
    const unitPrice = product?.price ?? 219;
    const subtotal = unitPrice * quantity;
    const deliveryFee = 35;
    return {
      id: `SCH-${String(3100 + index)}`,
      trackingId: `SCH${String(730000 + index)}`,
      customerName: customer?.name ?? "Demo Customer",
      ...(customer ? { customerId: customer.id } : {}),
      phone: customer?.phone ?? "+91 9800000000",
      address: `${100 + index} ${outlet?.area ?? "Pune"}`,
      pincode: outlet?.pincodes[0] ?? "411028",
      outletId: outlet?.id ?? "hadapsar",
      items: product
        ? [
            {
              productId: product.id,
              name: product.name,
              portion: "Full" as const,
              quantity,
              price: unitPrice,
              image: product.image,
            },
          ]
        : [],
      subtotal,
      discount: 0,
      deliveryFee,
      total: subtotal + deliveryFee,
      status,
      paymentStatus: status === "Cancelled" ? ("Refunded" as const) : ("Demo paid" as const),
      createdAt: new Date(
        Date.now() - index * (index < 12 ? 1000 * 60 * 47 : 1000 * 60 * 60 * 7),
      ).toISOString(),
    };
  });
  const coupons: DemoCoupon[] = [
    {
      code: "WELCOME20",
      title: "First order, 20% off",
      description: "A warm welcome to the table.",
      discount: 20,
      kind: "percent",
      active: true,
    },
    {
      code: "CHUTNEY10",
      title: "10% off your feast",
      description: "A little extra with every order.",
      discount: 10,
      kind: "percent",
      active: true,
    },
    {
      code: "BIRYANI15",
      title: "Biryani day, 15% off",
      description: "Save on your favourite dum.",
      discount: 15,
      kind: "percent",
      active: true,
    },
    {
      code: "FIRST50",
      title: "₹50 off your first order",
      description: "A flavourful first visit.",
      discount: 50,
      kind: "fixed",
      active: true,
    },
    {
      code: "FREEDELIVERY",
      title: "Free delivery",
      description: "Your delivery fee is on us.",
      discount: 35,
      kind: "delivery",
      active: true,
    },
  ];
  return {
    products,
    outlets,
    orders,
    customers,
    coupons,
    enquiries: [],
    categories: [
      { id: "chinese", name: "Chinese" },
      { id: "biryani", name: "Biryani" },
    ],
    roles: [
      { id: "admin", name: "Super Admin", permissions: "All operations" },
      { id: "customer", name: "Customer", permissions: "Own account and orders" },
      { id: "franchise", name: "Franchise", permissions: "Assigned outlet operations" },
    ],
    settings: { supportEmail: "support@samschinesehut.demo", deliveryFee: 35, notice: "" },
    banners: [
      {
        id: "banner-wok",
        title: "Made in the wok. Made for you.",
        subtitle: "A little fire, a lot of flavour.",
        active: true,
      },
      {
        id: "banner-biryani",
        title: "Slow dum. Big comfort.",
        subtitle: "Biryani worth staying in for.",
        active: true,
      },
      {
        id: "banner-family",
        title: "One table. Every craving.",
        subtitle: "Chinese favourites and Pune-style biryani.",
        active: true,
      },
    ],
  };
}

export function isOutletAvailableForPincode(outlet: Outlet, pincode: string) {
  return outlet.isOpen && outlet.pincodes.includes(pincode.trim());
}

export function getServiceableOutlets(outlets: Outlet[], pincode: string) {
  return outlets.filter((outlet) => isOutletAvailableForPincode(outlet, pincode));
}

export function getPortionPrice(product: FoodItem, portion: Portion) {
  return portion === "Half" ? Math.round(product.price * 0.58) : product.price;
}

interface DemoContextValue {
  data: DemoData;
  cart: CartLine[];
  user: DemoUser | null;
  pincode: string;
  outletId: string;
  ready: boolean;
  cartCount: number;
  addToCart: (productId: string, portion?: Portion, quantity?: number) => boolean;
  changeCartQuantity: (productId: string, portion: Portion, quantity: number) => void;
  clearCart: () => void;
  setPincode: (pincode: string) => void;
  setOutlet: (outletId: string) => void;
  loginDemo: (role: DemoRole, outletId?: string) => void;
  loginCustomer: (email: string) => boolean;
  registerCustomer: (name: string, email: string, phone: string) => boolean;
  updateCustomer: (name: string, phone: string) => void;
  setAddresses: (addresses: string[]) => void;
  editData: (update: (data: DemoData) => DemoData) => void;
  recordPaymentFailure: (total: number) => void;
  logoutDemo: () => void;
  createOrder: (input: OrderInput) => CreateOrderResult;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleOutletOpen: (outletId: string) => void;
  toggleProductAvailability: (productId: string) => void;
  toggleOutletProduct: (outletId: string, productId: string) => void;
  toggleCoupon: (code: string) => void;
  addProduct: (name: string, price: number, category: FoodItem["category"]) => void;
  addEnquiry: (kind: DemoEnquiry["kind"], name: string, contact: string, message: string) => void;
  calculateTotals: (couponCode?: string) => {
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    couponValid: boolean;
  };
  resetDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function readStoredData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const candidate = parsed as Partial<{
      data: DemoData;
      cart: CartLine[];
      user: DemoUser | null;
      pincode: string;
      outletId: string;
    }>;
    if (
      !candidate.data ||
      !Array.isArray(candidate.data.products) ||
      !Array.isArray(candidate.data.outlets) ||
      !Array.isArray(candidate.data.orders)
    )
      return null;
    return candidate;
  } catch {
    return null;
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(() => createSeedData());
  const [cart, setCart] = useState<CartLine[]>([]);
  const [user, setUser] = useState<DemoUser | null>(null);
  const [pincode, setPincodeState] = useState("");
  const [outletId, setOutletId] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredData();
    if (stored) {
      const existing = stored.data ?? createSeedData();
      setData({
        ...existing,
        products: existing.products.map((item) => ({
          ...item,
          image: productsSeed.find((seed) => seed.id === item.id)?.image ?? item.image,
        })),
      });
      setCart(Array.isArray(stored.cart) ? stored.cart : []);
      setUser(stored.user ?? null);
      setPincodeState(typeof stored.pincode === "string" ? stored.pincode : "");
      setOutletId(typeof stored.outletId === "string" ? stored.outletId : "");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ data, cart, user, pincode, outletId }),
      );
    } catch {
      // The demo remains interactive when browser storage is unavailable.
    }
  }, [cart, data, outletId, pincode, ready, user]);

  const addToCart = (productId: string, portion: Portion = "Full", quantity = 1) => {
    const product = data.products.find((item) => item.id === productId);
    const outlet = data.outlets.find((item) => item.id === outletId);
    if (!product || !product.available || !outlet || !isOutletAvailableForPincode(outlet, pincode))
      return false;
    if (
      !outlet.menuProductIds.includes(productId) ||
      outlet.disabledProductIds?.includes(productId)
    )
      return false;
    setCart((current) => {
      const match = current.find(
        (line) => line.productId === productId && line.portion === portion,
      );
      if (match) {
        return current.map((line) =>
          line === match ? { ...line, quantity: Math.min(99, line.quantity + quantity) } : line,
        );
      }
      return [...current, { productId, portion, quantity }];
    });
    return true;
  };

  const changeCartQuantity = (productId: string, portion: Portion, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((line) => !(line.productId === productId && line.portion === portion))
        : current.map((line) =>
            line.productId === productId && line.portion === portion
              ? { ...line, quantity: Math.min(99, quantity) }
              : line,
          ),
    );
  };

  const calculateTotals = (couponCode = "") => {
    const subtotal = cart.reduce((sum, line) => {
      const product = data.products.find((item) => item.id === line.productId);
      return sum + (product ? getPortionPrice(product, line.portion) * line.quantity : 0);
    }, 0);
    const coupon = data.coupons.find(
      (item) => item.active && item.code.toLowerCase() === couponCode.trim().toLowerCase(),
    );
    let discount = 0;
    let deliveryFee = subtotal ? (data.settings?.deliveryFee ?? 35) : 0;
    if (coupon?.kind === "percent") discount = Math.round((subtotal * coupon.discount) / 100);
    if (coupon?.kind === "fixed") discount = Math.min(subtotal, coupon.discount);
    if (coupon?.kind === "delivery") deliveryFee = 0;
    return {
      subtotal,
      discount,
      deliveryFee,
      total: subtotal - discount + deliveryFee,
      couponValid: Boolean(coupon),
    };
  };

  const createOrder = (input: OrderInput): CreateOrderResult => {
    const outlet = data.outlets.find((item) => item.id === outletId);
    if (!outlet || !isOutletAvailableForPincode(outlet, input.pincode))
      return { ok: false, error: "Choose an open outlet that serves this pincode." };
    if (input.pincode.trim() !== pincode)
      return { ok: false, error: "Your delivery pincode must match the selected outlet." };
    if (cart.length === 0) return { ok: false, error: "Add a dish to your cart first." };
    if (
      cart.some(
        (line) =>
          !data.products.some((item) => item.id === line.productId && item.available) ||
          !outlet.menuProductIds.includes(line.productId) ||
          outlet.disabledProductIds?.includes(line.productId),
      )
    ) {
      return {
        ok: false,
        error: "Remove dishes that are unavailable at your selected kitchen before checkout.",
      };
    }
    const totals = calculateTotals(input.couponCode);
    const items = cart.flatMap((line) => {
      const product = data.products.find((item) => item.id === line.productId);
      return product
        ? [
            {
              productId: product.id,
              name: product.name,
              portion: line.portion,
              quantity: line.quantity,
              price: getPortionPrice(product, line.portion),
              image: product.image,
            },
          ]
        : [];
    });
    const token = crypto.randomUUID().slice(0, 8).toUpperCase();
    const id = `SCH-${token}`;
    const trackingId = `TRACK-${token}`;
    const order: DemoOrder = {
      id,
      trackingId,
      ...(user?.role === "customer" && user.customerId ? { customerId: user.customerId } : {}),
      customerName: input.customerName.trim() || user?.name || "Guest Customer",
      phone: input.phone.trim() || "+91 9800000000",
      address: input.address.trim(),
      pincode: input.pincode.trim(),
      outletId,
      items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      status: "New Orders",
      paymentStatus: "Demo paid",
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, orders: [order, ...current.orders] }));
    setCart([]);
    return { ok: true, orderId: id };
  };

  const signInCustomer = (customer: DemoCustomer) =>
    setUser({
      role: "customer",
      name: customer.name,
      customerId: customer.id,
      phone: customer.phone,
      addresses: customer.addresses ?? [],
    });

  const updateSignedInCustomer = (
    values: Partial<Pick<DemoCustomer, "name" | "phone" | "addresses">>,
  ) => {
    if (user?.role !== "customer") return;
    setUser({ ...user, ...values });
    setData((current) => ({
      ...current,
      customers: current.customers.map((customer) =>
        customer.id === user.customerId ? { ...customer, ...values } : customer,
      ),
    }));
  };

  const value = useMemo<DemoContextValue>(
    () => ({
      data,
      cart,
      user,
      pincode,
      outletId,
      ready,
      cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
      addToCart,
      changeCartQuantity,
      clearCart: () => setCart([]),
      setPincode: (value) => {
        setPincodeState(value.trim());
        setOutletId("");
      },
      setOutlet: (value) => setOutletId(value),
      loginDemo: (role, selectedOutlet) => {
        if (role === "customer") {
          const customer =
            data.customers.find((item) => item.id === "customer-001") ?? data.customers[0];
          if (customer) {
            signInCustomer(customer);
            return;
          }
        }
        const outlet = data.outlets.find((item) => item.id === selectedOutlet) ?? data.outlets[0];
        setUser({
          role,
          name:
            role === "customer"
              ? "Demo Customer"
              : role === "admin"
                ? "Sam's Admin"
                : `${outlet?.name ?? "Demo"} Outlet`,
          ...(role === "franchise" && outlet ? { outletId: outlet.id } : {}),
        });
      },
      loginCustomer: (email) => {
        const customer = data.customers.find(
          (item) => item.email.toLowerCase() === email.toLowerCase(),
        );
        if (!customer) return false;
        signInCustomer(customer);
        return true;
      },
      registerCustomer: (name, email, phone) => {
        if (
          !name.trim() ||
          data.customers.some((item) => item.email.toLowerCase() === email.toLowerCase())
        )
          return false;
        const customer = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email,
          phone: phone.trim(),
          orders: 0,
          spend: 0,
        };
        setData((current) => ({ ...current, customers: [...current.customers, customer] }));
        signInCustomer(customer);
        return true;
      },
      updateCustomer: (name, phone) =>
        updateSignedInCustomer({ name: name.trim(), phone: phone.trim() }),
      setAddresses: (addresses) => updateSignedInCustomer({ addresses }),
      editData: (update) => setData(update),
      recordPaymentFailure: (total) =>
        setData((current) => ({
          ...current,
          failedPayments: [
            { id: crypto.randomUUID(), outletId, total, createdAt: new Date().toISOString() },
            ...(current.failedPayments ?? []),
          ],
        })),
      logoutDemo: () => setUser(null),
      createOrder,
      updateOrderStatus: (orderId, status) =>
        setData((current) => ({
          ...current,
          orders: current.orders.map((order) => {
            if (
              order.id !== orderId ||
              (user?.role !== "admin" &&
                (user?.role !== "franchise" || user.outletId !== order.outletId))
            )
              return order;
            if (order.status === "Delivered" || order.status === "Cancelled") return order;
            if (
              status === "Cancelled" &&
              user.role === "franchise" &&
              order.status !== "New Orders"
            )
              return order;
            if (
              status !== "Cancelled" &&
              initialOrderStatuses[initialOrderStatuses.indexOf(order.status) + 1] !== status
            )
              return order;
            return {
              ...order,
              status,
              updatedAt: new Date().toISOString(),
              paymentStatus: status === "Cancelled" ? "Refunded" : order.paymentStatus,
            };
          }),
        })),
      toggleOutletOpen: (id) =>
        setData((current) => ({
          ...current,
          outlets: current.outlets.map((outlet) =>
            outlet.id === id ? { ...outlet, isOpen: !outlet.isOpen } : outlet,
          ),
        })),
      toggleProductAvailability: (id) =>
        setData((current) => ({
          ...current,
          products: current.products.map((product) =>
            product.id === id ? { ...product, available: !product.available } : product,
          ),
        })),
      toggleOutletProduct: (id, productId) =>
        setData((current) => ({
          ...current,
          outlets: current.outlets.map((outlet) => {
            if (outlet.id !== id) return outlet;
            const hasProduct = outlet.menuProductIds.includes(productId);
            return {
              ...outlet,
              menuProductIds: hasProduct
                ? outlet.menuProductIds.filter((item) => item !== productId)
                : [...outlet.menuProductIds, productId],
            };
          }),
        })),
      toggleCoupon: (code) =>
        setData((current) => ({
          ...current,
          coupons: current.coupons.map((coupon) =>
            coupon.code === code ? { ...coupon, active: !coupon.active } : coupon,
          ),
        })),
      addProduct: (name, price, category) => {
        const normalized = name.trim();
        if (!normalized || price <= 0) return;
        const newProduct: FoodItem = {
          id: `demo-${Date.now()}`,
          name: normalized,
          category,
          veg: true,
          regularPrice: Math.round(price * 1.15),
          price,
          description: "Freshly prepared, just the way you like it.",
          image: category === "Biryani" ? dumBiryani : wokNoodles,
          available: true,
          spicy: "Medium",
        };
        setData((current) => ({
          ...current,
          products: [newProduct, ...current.products],
          outlets: current.outlets.map((outlet) => ({
            ...outlet,
            menuProductIds: [newProduct.id, ...outlet.menuProductIds],
          })),
        }));
      },
      addEnquiry: (kind, name, contact, message) => {
        setData((current) => ({
          ...current,
          enquiries: [
            {
              id: `ENQ-${Date.now()}`,
              kind,
              name: name.trim(),
              contact: contact.trim(),
              message: message.trim(),
              createdAt: new Date().toISOString(),
            },
            ...current.enquiries,
          ],
        }));
      },
      calculateTotals,
      resetDemoData: () => {
        setData(createSeedData());
        setCart([]);
        setUser(null);
        setPincodeState("");
        setOutletId("");
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Reset still applies to the in-memory demo state.
        }
      },
    }),
    [cart, data, outletId, pincode, ready, user],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used within DemoProvider");
  return context;
}

export const brandLogoUrl = "/brand-logo.png";
export const heroImage = wokNoodles;
export const biryaniImage = dumBiryani;
