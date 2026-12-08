import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useOutletContext,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Home as HomeIcon,
  MapPin,
  Pause,
  Play,
  Plus,
  ReceiptText,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  biryaniImage,
  getPortionPrice,
  getServiceableOutlets,
  heroImage,
  initialOrderStatuses,
  useDemo,
  type DemoRole,
  type FoodItem,
  type Portion,
} from "../lib/demo-store";
import {
  Brand,
  ButtonLink,
  credentials,
  dateLabel,
  downloadFile,
  Empty,
  Heading,
  outletEmail,
  Page,
  rs,
  useOutletName,
} from "./shared";

const links = [
  ["Home", "/"],
  ["Menu", "/menu"],
  ["Offers", "/offers"],
  ["Outlets", "/outlets"],
];
const mobile = [
  [HomeIcon, "Home", "/"],
  [Utensils, "Menu", "/menu"],
  [ShoppingBag, "Cart", "/cart"],
  [ReceiptText, "Orders", "/account/orders"],
  [UserRound, "Profile", "/account/profile"],
] as const;
const useShop = () => useOutletContext<{ locate: () => void; cart: () => void }>();

const footerGroups = [
  {
    id: "explore",
    title: "Explore",
    items: [
      ["Our story", "/about"],
      ["Food menu", "/menu"],
      ["Outlets", "/outlets"],
      ["Offers", "/offers"],
    ],
  },
  {
    id: "support",
    title: "Support",
    items: [
      ["Track order", "/track"],
      ["Contact us", "/contact"],
      ["Franchise enquiry", "/franchise-enquiry"],
      ["Demo access", "/login"],
    ],
  },
  {
    id: "policies",
    title: "Policies",
    items: [
      ["Privacy policy", "/privacy"],
      ["Terms and conditions", "/terms"],
      ["Cancellation and refunds", "/refunds"],
    ],
  },
] as const;

function ShopFooter({
  locationLabel,
  chooseLocation,
}: {
  locationLabel: string;
  chooseLocation: () => void;
}) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [trackingId, setTrackingId] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <footer className="shop-footer">
      <div className="footer-service">
        <div className="wrap footer-service-layout">
          <img
            className="footer-dish footer-dish-noodles"
            src={showcasedDishes[0].photo}
            alt=""
            width={420}
            height={420}
            loading="lazy"
          />
          <div className="footer-quick-actions">
            <section className="footer-action" aria-labelledby="footer-location">
              <MapPin className="footer-action-icon" size={21} aria-hidden="true" />
              <div>
                <h2 id="footer-location">Delivery location</h2>
                <p>{locationLabel}</p>
              </div>
              <button className="button secondary" type="button" onClick={chooseLocation}>
                Choose location <ArrowUpRight size={15} />
              </button>
            </section>
            <form
              className="footer-action footer-track-form"
              aria-labelledby="footer-tracking-title"
              onSubmit={(event) => {
                event.preventDefault();
                const id = trackingId.trim();
                if (id) navigate("/track/" + encodeURIComponent(id));
              }}
            >
              <ReceiptText className="footer-action-icon" size={21} aria-hidden="true" />
              <h2 id="footer-tracking-title">Track an order</h2>
              <div className="footer-track-fields">
                <input
                  aria-label="Footer order or tracking ID"
                  placeholder="Order or tracking ID"
                  value={trackingId}
                  onChange={(event) => setTrackingId(event.target.value)}
                  maxLength={48}
                  required
                />
                <button className="button primary" disabled={!trackingId.trim()}>
                  Track
                </button>
              </div>
            </form>
          </div>
          <img
            className="footer-dish footer-dish-biryani"
            src={showcasedDishes[1].photo}
            alt=""
            width={420}
            height={420}
            loading="lazy"
          />
        </div>
      </div>
      <div className="wrap footer-brand">
        <Brand />
        <p>Wok classics and slow-cooked dum biryani, served across Pune.</p>
      </div>
      <nav className="wrap footer-grid" aria-label="Footer navigation">
        {footerGroups.map(({ id, title, items }) => (
          <div className="footer-group" key={id}>
            <h2 className="footer-group-title">{title}</h2>
            <button
              className="footer-group-toggle"
              type="button"
              aria-expanded={expanded === id}
              aria-controls={"footer-links-" + id}
              onClick={() => setExpanded((current) => (current === id ? null : id))}
            >
              {title}
              <ChevronDown size={17} />
            </button>
            <ul className="footer-links" id={"footer-links-" + id}>
              {items.map(([label, destination]) => (
                <li key={destination}>
                  <Link to={destination}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="wrap copyright">
        <span>© {new Date().getFullYear()} Sam’s Chinese Hut · Interactive demo</span>
        <a className="photo-credits-link" href="/photo-credits.html">
          Photo credits
        </a>
        <button
          className="button secondary back-to-top"
          type="button"
          onClick={() => {
            document
              .querySelector<HTMLElement>(".shop-header .brand")
              ?.focus({ preventScroll: true });
            window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
          }}
        >
          <ArrowUp size={16} /> Back to top
        </button>
      </div>
    </footer>
  );
}

export function Storefront() {
  const demo = useDemo();
  const [locate, setLocate] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  const outlet = demo.data.outlets.find((item) => item.id === demo.outletId);
  useEffect(() => {
    window.scrollTo(0, 0);
    setDrawer(false);
  }, [pathname]);
  return (
    <div className="storefront">
      <header className="shop-header wrap">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, to]) => (
            <NavLink end={to === "/"} key={to} to={to!}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button className="location-button" onClick={() => setLocate(true)}>
            <MapPin size={19} />
            <span>
              <small>DELIVER TO</small>
              <b>{outlet?.name ?? "Set location"}</b>
            </span>
          </button>
          <Link className="icon-button profile-link" to="/account" aria-label="Profile">
            <UserRound size={20} />
          </Link>
          <button
            className="icon-button bag"
            aria-label="Open cart"
            onClick={() => setDrawer(true)}
          >
            <ShoppingBag size={19} />
            <span>{demo.cartCount}</span>
          </button>
        </div>
      </header>
      {demo.data.settings?.notice && (
        <div className="wrap storefront-notice">{demo.data.settings.notice}</div>
      )}
      <main>
        <Outlet context={{ locate: () => setLocate(true), cart: () => setDrawer(true) }} />
      </main>
      <ShopFooter
        chooseLocation={() => setLocate(true)}
        locationLabel={outlet ? outlet.name + " · " + demo.pincode : "Check a Pune pincode"}
      />
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {mobile.map(([Icon, label, to]) => (
          <NavLink key={label} to={to} end={to === "/"}>
            <Icon size={19} />
            {label}
            {label === "Cart" && demo.cartCount > 0 ? " (" + demo.cartCount + ")" : ""}
          </NavLink>
        ))}
      </nav>
      {locate && <LocationDialog close={() => setLocate(false)} />}
      <Dialog open={drawer} onOpenChange={setDrawer}>
        <DialogContent className="cart-drawer">
          <DialogTitle>Your cart</DialogTitle>
          <DialogDescription>Review your dishes before checkout.</DialogDescription>
          <CartLines />
          <ButtonLink to="/cart">View cart</ButtonLink>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LocationDialog({ close }: { close: () => void }) {
  const demo = useDemo();
  const [draft, setDraft] = useState(demo.pincode);
  const [search, setSearch] = useState(demo.pincode);
  const outlets = getServiceableOutlets(demo.data.outlets, search);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="shop-dialog">
        <DialogTitle>Where are we delivering?</DialogTitle>
        <DialogDescription>Enter a Pune pincode and choose an open kitchen.</DialogDescription>
        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(draft);
          }}
        >
          <input
            aria-label="Delivery pincode"
            required
            pattern="[0-9]{6}"
            inputMode="numeric"
            maxLength={6}
            placeholder="e.g. 411028"
            value={draft}
            onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
          />
          <button className="button primary">Find outlets</button>
        </form>
        <div className="chips">
          {demo.data.outlets.map((outlet) => (
            <button
              key={outlet.id}
              className="chip"
              onClick={() => {
                const code = outlet.pincodes[0] ?? "";
                setDraft(code);
                setSearch(code);
              }}
            >
              {outlet.name}
            </button>
          ))}
        </div>
        {search &&
          (outlets.length ? (
            outlets.map((outlet) => (
              <button
                key={outlet.id}
                className="outlet-option"
                onClick={() => {
                  if (demo.pincode !== search) demo.setPincode(search);
                  demo.setOutlet(outlet.id);
                  close();
                  toast.success("Delivering from " + outlet.name);
                }}
              >
                <MapPin size={20} />
                <span>
                  <b>{outlet.name}</b>
                  <small>
                    {outlet.eta} · {search}
                  </small>
                </span>
                <ArrowRight size={17} />
              </button>
            ))
          ) : (
            <p role="status">No open kitchen serves {search}.</p>
          ))}
      </DialogContent>
    </Dialog>
  );
}

export function Home() {
  const { data } = useDemo();
  const [slide, setSlide] = useState(0);
  const [diet, setDiet] = useState("All");
  const [pause, setPause] = useState(false);
  const slides = data.banners.filter((banner) => banner.active);
  const count = slides.length;
  useEffect(() => {
    if (pause || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, pause]);
  const index = slide % Math.max(count, 1);
  const banner = slides[index];
  const image =
    banner?.id === "banner-biryani"
      ? biryaniImage
      : banner?.id === "banner-family"
        ? (data.products.find((item) => item.id === "veg-manchurian")?.image ?? heroImage)
        : heroImage;
  return (
    <Page title="Food Junction for All">
      <section
        className="wrap hero plated-hero"
        onMouseEnter={() => setPause(true)}
        onMouseLeave={() => setPause(false)}
        onFocus={() => setPause(true)}
        onBlur={() => setPause(false)}
      >
        <div className="hero-art">
          <AnimatePresence initial={false}>
            <motion.div
              className="hero-art-layer"
              key={image}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="hero-plate">
                <img src={image} alt="" fetchPriority="high" />
              </div>
              <div className="hero-side hero-side-top">
                <img
                  src={
                    data.products.find((item) => item.id === "veg-manchurian")?.image ??
                    biryaniImage
                  }
                  alt=""
                />
              </div>
              <div className="hero-side hero-side-bottom">
                <img src={image === biryaniImage ? heroImage : biryaniImage} alt="" />
              </div>
            </motion.div>
          </AnimatePresence>
          <IngredientAccent ingredient="basil" placement="hero" />
          <IngredientAccent ingredient="dumplings" placement="hero-dumplings" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="hero-content"
            key={banner?.id ?? "home"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <span className="eyebrow hero-eyebrow">
              <Flame size={16} /> WOK-FIRED IN PUNE
            </span>
            <h1>{banner?.title ?? "Big flavour. Fresh from the wok."}</h1>
            <p>{banner?.subtitle ?? "Chinese favourites and slow-cooked dum biryani."}</p>
            <div className="hero-actions">
              <ButtonLink to="/menu">Explore the menu</ButtonLink>
              <Link className="hero-link" to="/offers">
                View offers <ArrowUpRight size={15} />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
        {count > 1 && (
          <div className="hero-pagination">
            {slides.map((item, i) => (
              <button
                key={item.id}
                className={index === i ? "current" : ""}
                aria-label={item.title}
                aria-pressed={index === i}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        )}
        <div className="hero-caption">
          <Star size={16} fill="currentColor" /> 4.8 · <Clock size={16} /> 25–45 min
        </div>
      </section>
      <DishShowcase />
      <section className="wrap shop-section category-section">
        <IngredientAccent ingredient="tomato" placement="categories" />
        <IngredientAccent ingredient="spring-rolls" placement="category-rolls" />
        <span className="eyebrow">
          <Flame size={15} /> THE MENU
        </span>
        <h2>Find your flavour.</h2>
        <div className="category-grid">
          {[
            ["Chinese", heroImage, "The wok classics"],
            ["Biryani", biryaniImage, "Slow-cooked dum"],
          ].map(([label, photo, tag]) => (
            <Link key={label} to={"/menu/" + label?.toLowerCase()} className="category-card">
              <img className="category-photo" src={photo} alt="" loading="lazy" />
              <span>
                <small>{tag}</small>
                <strong>{label}</strong>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap shop-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              <Star size={15} /> CUSTOMER FAVOURITES
            </span>
            <h2>Trending now.</h2>
          </div>
          <div className="chips">
            {["All", "Veg", "Non-Veg"].map((value) => (
              <button
                className={"chip " + (diet === value ? "selected" : "")}
                key={value}
                onClick={() => setDiet(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="food-carousel">
          {data.products
            .filter((item) => diet === "All" || item.veg === (diet === "Veg"))
            .slice(0, 10)
            .map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
        </div>
      </section>
      <section className="wrap shop-section">
        <h2>Signature picks.</h2>
        <div className="food-grid">
          {data.products
            .filter((item) =>
              [
                "chicken-hakka-noodles",
                "veg-manchurian",
                "chicken-dum-biryani",
                "paneer-biryani",
              ].includes(item.id),
            )
            .map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
        </div>
      </section>
      <section className="wrap shop-section">
        <div className="section-head">
          <h2>Offers from the hut.</h2>
          <Link className="text-link" to="/offers">
            All offers <ArrowRight size={16} />
          </Link>
        </div>
        <OfferCards limit={2} />
      </section>
      <section className="wrap shop-section meal">
        <div>
          <span className="eyebrow">
            <Utensils size={16} /> BUILD YOUR MEAL
          </span>
          <h2>Make it a feast.</h2>
          <p>Pick a wok favourite, add a side and round it off with dum biryani.</p>
          <ButtonLink to="/menu">Build your meal</ButtonLink>
        </div>
        <img
          src={biryaniImage}
          alt="Dum biryani with caramelised onions and herbs"
          loading="lazy"
        />
      </section>
      <section className="wrap shop-section">
        <div className="section-head">
          <h2>Kitchens near you.</h2>
          <Link className="text-link" to="/outlets">
            All outlets <ArrowRight size={16} />
          </Link>
        </div>
        <OutletCards limit={3} />
      </section>
      <section className="wrap shop-section story">
        <div>
          <span className="eyebrow">FOOD JUNCTION FOR ALL</span>
          <h2>From our wok to your table.</h2>
          <p>
            From flame-kissed noodles to slow dum biryani, our Pune kitchens cook the dishes we love
            to share.
          </p>
          <Link className="text-link" to="/about">
            Our story <ArrowRight size={16} />
          </Link>
        </div>
        <blockquote>
          <span className="stars">★★★★★</span>
          <p>
            “The Hakka noodles arrived hot and smoky. We ordered the biryani again the next
            weekend.”
          </p>
          <cite>Prajakta · Demo customer review</cite>
        </blockquote>
      </section>
    </Page>
  );
}

function IngredientAccent({
  ingredient,
  placement,
}: {
  ingredient: "basil" | "tomato" | "onion" | "coriander" | "spring-rolls" | "dumplings";
  placement:
    | "hero"
    | "showcase-start"
    | "showcase-end"
    | "categories"
    | "showcase-onion"
    | "showcase-coriander"
    | "category-rolls"
    | "hero-dumplings";
}) {
  const format = ingredient === "basil" || ingredient === "tomato" ? "jpg" : "webp";
  return (
    <motion.span
      aria-hidden="true"
      className={"ingredient-accent ingredient-" + ingredient + " ingredient-" + placement}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55 }}
    >
      <img src={"/food/accent-" + ingredient + "." + format} alt="" loading="lazy" />
    </motion.span>
  );
}

const showcasedDishes = [
  { id: "chicken-hakka-noodles", photo: "/food/showcase-noodles.webp" },
  { id: "chicken-dum-biryani", photo: "/food/showcase-biryani.webp" },
  { id: "veg-manchurian", photo: "/food/showcase-manchurian.webp" },
] as const;

function DishShowcase() {
  const { data } = useDemo();
  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const lineup = useRef<HTMLDivElement>(null);
  const visible = useInView(lineup);
  const reducedMotion = useReducedMotion();
  const dishes = showcasedDishes.flatMap(({ id, photo }) => {
    const item = data.products.find((product) => product.id === id && product.available);
    return item ? [{ item, photo }] : [];
  });
  const count = dishes.length;
  useEffect(() => {
    if (!visible || paused || interacting || reducedMotion || count < 2) return;
    const timer = window.setTimeout(() => setPosition((current) => (current + 1) % count), 5000);
    return () => window.clearTimeout(timer);
  }, [count, interacting, paused, position, reducedMotion, visible]);
  if (!dishes.length) return null;

  const first = position % count;
  const orderedDishes = [...dishes.slice(first), ...dishes.slice(0, first)];
  const openOutlets = data.outlets.filter((outlet) => outlet.isOpen);
  const pincodes = new Set(openOutlets.flatMap((outlet) => outlet.pincodes));
  const stats = [
    {
      label: "Dishes on the menu",
      count: data.products.filter((item) => item.available).length,
      icon: Utensils,
      to: "/menu",
    },
    { label: "Open Pune kitchens", count: openOutlets.length, icon: Store, to: "/outlets" },
    { label: "Pincodes served", count: pincodes.size, icon: MapPin, to: "/outlets" },
  ];

  return (
    <section className="wrap dish-showcase" aria-labelledby="dish-showcase-title">
      <IngredientAccent ingredient="basil" placement="showcase-start" />
      <IngredientAccent ingredient="tomato" placement="showcase-end" />
      <IngredientAccent ingredient="onion" placement="showcase-onion" />
      <IngredientAccent ingredient="coriander" placement="showcase-coriander" />
      <div className="dish-showcase-intro">
        <span className="eyebrow">
          <Utensils size={15} /> SIGNATURE DISHES
        </span>
        <h2 id="dish-showcase-title">Meet your next craving.</h2>
        <p>Smoky wok noodles, slow-cooked dum biryani and Manchurian in our house garlic sauce.</p>
      </div>
      <div
        className="dish-showcase-lineup"
        ref={lineup}
        onMouseEnter={() => setInteracting(true)}
        onMouseLeave={() =>
          setInteracting(lineup.current?.contains(document.activeElement) ?? false)
        }
        onFocus={() => setInteracting(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setInteracting(event.currentTarget.matches(":hover"));
          }
        }}
      >
        {orderedDishes.map(({ item, photo }, index) => (
          <motion.article
            key={item.id}
            layout={reducedMotion ? false : "position"}
            className="dish-showcase-item"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.07, layout: { duration: 0.34 } }}
          >
            <Link to={"/food/" + item.id} className="dish-showcase-link">
              <span className="dish-showcase-visual">
                <img src={photo} alt="" loading="lazy" width={420} height={420} />
              </span>
              <span className="dish-showcase-name">
                {item.name}
                <ArrowUpRight size={17} />
              </span>
              <span className="dish-showcase-price">From {rs(getPortionPrice(item, "Half"))}</span>
            </Link>
          </motion.article>
        ))}
      </div>
      {count > 1 && (
        <div className="dish-showcase-controls" role="group" aria-label="Dishes slideshow controls">
          <button
            type="button"
            className="icon-button"
            aria-label="Previous dish"
            onClick={() => setPosition((current) => (current + count - 1) % count)}
          >
            <ChevronLeft size={17} />
          </button>
          <span className="dish-showcase-slide-count">
            {first + 1} / {count}
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Next dish"
            onClick={() => setPosition((current) => (current + 1) % count)}
          >
            <ChevronRight size={17} />
          </button>
          {!reducedMotion && (
            <button
              type="button"
              className="icon-button"
              aria-label={paused ? "Play dishes slideshow" : "Pause dishes slideshow"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          )}
        </div>
      )}
      <div className="dish-showcase-stats">
        {stats.map(({ label, count, icon: Icon, to }) => (
          <Link to={to} key={label} className="dish-showcase-stat">
            <Icon className="dish-showcase-stat-icon" size={20} aria-hidden="true" />
            <span>
              <strong>{count}</strong>
              <small>{label}</small>
            </span>
            <ArrowUpRight className="dish-showcase-stat-arrow" size={15} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function FoodCard({ item }: { item: FoodItem }) {
  const [show, setShow] = useState(false);
  const demo = useDemo();
  const outlet = demo.data.outlets.find((entry) => entry.id === demo.outletId);
  const available =
    item.available &&
    (!outlet ||
      (outlet.isOpen &&
        outlet.menuProductIds.includes(item.id) &&
        !outlet.disabledProductIds?.includes(item.id)));
  return (
    <motion.article
      className="food-card"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "80px" }}
    >
      <Link className="food-photo" to={"/food/" + item.id}>
        <img src={item.image} alt={item.name} loading="lazy" />
        <span
          className={"diet-dot " + (item.veg ? "veg" : "nonveg")}
          aria-label={item.veg ? "Veg" : "Non-Veg"}
        />
      </Link>
      <div className="food-body">
        <small>
          {item.category} · {item.spicy}
        </small>
        <Link to={"/food/" + item.id}>
          <h3>{item.name}</h3>
        </Link>
        <p>{item.description}</p>
        <div className="food-bottom">
          <span>
            <b>{rs(item.price)}</b> <del>{rs(item.regularPrice)}</del>
          </span>
          <button
            className="icon-button add"
            disabled={!available}
            aria-label={"Add " + item.name}
            onClick={() => setShow(true)}
          >
            <Plus size={19} />
          </button>
        </div>
        {!available && <small>Currently unavailable</small>}
      </div>
      {show && <Customize item={item} close={() => setShow(false)} />}
    </motion.article>
  );
}

function Customize({ item, close }: { item: FoodItem; close: () => void }) {
  const demo = useDemo();
  const shop = useShop();
  const [portion, setPortion] = useState<Portion>("Full");
  const [quantity, setQuantity] = useState(1);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="shop-dialog bottom-sheet">
        <DialogTitle>{item.name}</DialogTitle>
        <DialogDescription>{item.description}</DialogDescription>
        <div className="chips">
          {(["Half", "Full"] as const).map((value) => (
            <button
              key={value}
              className={"chip " + (portion === value ? "selected" : "")}
              onClick={() => setPortion(value)}
            >
              {value} · {rs(getPortionPrice(item, value))}
            </button>
          ))}
        </div>
        <label>
          Quantity
          <input
            type="number"
            min={1}
            max={20}
            value={quantity}
            onChange={(event) => setQuantity(Math.min(20, Math.max(1, Number(event.target.value))))}
          />
        </label>
        <button
          className="button primary"
          onClick={() => {
            if (!demo.outletId) {
              close();
              shop.locate();
              return;
            }
            if (!demo.addToCart(item.id, portion, quantity)) {
              toast.error("This dish is unavailable at your selected kitchen.");
              return;
            }
            toast.success(quantity + " × " + item.name + " added", {
              action: { label: "Cart", onClick: shop.cart },
            });
            close();
          }}
        >
          {demo.outletId
            ? "Add to cart · " + rs(getPortionPrice(item, portion) * quantity)
            : "Choose delivery location"}
        </button>
      </DialogContent>
    </Dialog>
  );
}

export function Menu({ category }: { category?: string }) {
  const { data, outletId } = useDemo();
  const shop = useShop();
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState("All");
  const [sort, setSort] = useState("featured");
  const title = category ? category + " Menu" : "Food Menu";
  const shown = data.products.filter(
    (item) =>
      (!category || item.category === category) &&
      (diet === "All" || item.veg === (diet === "Veg")) &&
      (item.name + " " + item.description).toLowerCase().includes(search.toLowerCase().trim()),
  );
  if (sort !== "featured")
    shown.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  return (
    <Page title={title}>
      <section className="wrap inner-page">
        <Heading
          title={title}
          subtitle="Wok-tossed classics, bold sauces and slow-cooked dum biryani."
          action={
            !outletId && (
              <button className="button secondary" onClick={shop.locate}>
                <MapPin size={17} /> Set delivery location
              </button>
            )
          }
        />
        <div className="chips category-tabs">
          <NavLink end className="chip" to="/menu">
            All dishes
          </NavLink>
          <NavLink className="chip" to="/menu/chinese">
            Chinese
          </NavLink>
          <NavLink className="chip" to="/menu/biryani">
            Biryani
          </NavLink>
        </div>
        <div className="filterbar">
          <input
            aria-label="Search dishes"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dishes"
          />
          <select aria-label="Diet" value={diet} onChange={(event) => setDiet(event.target.value)}>
            <option>All</option>
            <option>Veg</option>
            <option>Non-Veg</option>
          </select>
          <select
            aria-label="Sort by price"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
        {shown.length ? (
          <div className="food-grid">
            {shown.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <Empty>No dishes match these filters.</Empty>
        )}
      </section>
    </Page>
  );
}

export function FoodDetails() {
  const { id } = useParams();
  const { data, outletId } = useDemo();
  const [show, setShow] = useState(false);
  const item = data.products.find((product) => product.id === id);
  if (!item) return <Information page="missing" />;
  const outlet = data.outlets.find((entry) => entry.id === outletId);
  const available =
    item.available &&
    (!outlet ||
      (outlet.isOpen &&
        outlet.menuProductIds.includes(item.id) &&
        !outlet.disabledProductIds?.includes(item.id)));
  return (
    <Page title={item.name} subtitle={item.description}>
      <section className="wrap inner-page">
        <Link className="text-link" to="/menu">
          ← Back to menu
        </Link>
        <div className="detail-grid">
          <motion.img
            key={item.id}
            src={item.image}
            alt={item.name}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.32 }}
          />
          <div>
            <span className="eyebrow">
              {item.category} · {item.veg ? "Veg" : "Non-Veg"}
            </span>
            <h1>{item.name}</h1>
            <p>{item.description}</p>
            <p>{item.spicy} spice</p>
            <p className="detail-price">
              {rs(item.price)} <del>{rs(item.regularPrice)}</del>
            </p>
            <button
              className="button primary detail-add"
              disabled={!available}
              onClick={() => setShow(true)}
            >
              {available ? "Choose portion" : "Currently unavailable"}
            </button>
          </div>
        </div>
        {show && <Customize item={item} close={() => setShow(false)} />}
      </section>
    </Page>
  );
}

function OfferCards({ limit }: { limit?: number }) {
  const { data } = useDemo();
  return (
    <div className="offer-grid">
      {data.coupons
        .filter((coupon) => coupon.active)
        .slice(0, limit)
        .map((coupon) => (
          <article className="offer-card" key={coupon.code}>
            <Flame size={25} />
            <h3>{coupon.title}</h3>
            <p>{coupon.description}</p>
            <button
              className="chip"
              onClick={() => {
                if (navigator.clipboard)
                  void navigator.clipboard
                    .writeText(coupon.code)
                    .then(() => toast.success("Copied " + coupon.code))
                    .catch(() => toast.info("Use " + coupon.code + " at checkout"));
                else toast.info("Use " + coupon.code + " at checkout");
              }}
            >
              {coupon.code} · Copy
            </button>
          </article>
        ))}
    </div>
  );
}
export function Offers() {
  return (
    <Page title="Offers">
      <section className="wrap inner-page">
        <Heading title="Offers from the hut." subtitle="Apply a promo code at checkout." />
        <OfferCards />
      </section>
    </Page>
  );
}

function OutletCards({ limit }: { limit?: number }) {
  const { data } = useDemo();
  const shop = useShop();
  return (
    <div className="outlet-grid">
      {data.outlets.slice(0, limit).map((outlet) => (
        <article className="panel outlet-card" key={outlet.id}>
          <span className="outlet-icon">
            <Store size={22} />
          </span>
          <span className="status">{outlet.isOpen ? "Open" : "Closed"}</span>
          <h3>{outlet.name}</h3>
          <p>
            {outlet.area} · {outlet.openingHours}
          </p>
          <p>{outlet.pincodes.join(", ")}</p>
          <div>
            <span>
              <Star size={15} /> {outlet.rating} · {outlet.eta}
            </span>
            <button className="text-link" disabled={!outlet.isOpen} onClick={shop.locate}>
              Choose <ArrowUpRight size={15} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
export function Outlets() {
  return (
    <Page title="Franchise outlets">
      <section className="wrap inner-page">
        <Heading
          title="Our Pune kitchens"
          subtitle="Check serviceable pincodes and choose your delivery kitchen."
        />
        <OutletCards />
        <div className="top-gap">
          <ButtonLink to="/franchise-enquiry">Open a franchise</ButtonLink>
        </div>
      </section>
    </Page>
  );
}

const information = {
  about: [
    "Our story",
    "Sam’s Chinese Hut brings Indo-Chinese wok cooking and slow-cooked dum biryani together. Our five Pune demo kitchens each have a local menu and delivery area.",
  ],
  privacy: [
    "Privacy policy",
    "This demo keeps orders, account details and preferences in your browser. Use sample information. Reset Demo Data on the demo login page clears demo changes and restores the samples.",
  ],
  terms: [
    "Terms and conditions",
    "Menu prices, opening hours and delivery estimates are sample values. Checkout creates a simulated order in the current browser.",
  ],
  refunds: [
    "Cancellation and refund policy",
    "Kitchen staff can reject incoming orders. Super Admin can cancel active orders. A cancelled paid demo order is marked refunded in the payment records.",
  ],
  missing: ["Page not found", "Return to the food menu to keep exploring."],
};
export function Information({ page }: { page: keyof typeof information }) {
  const [title, description] = information[page];
  return (
    <Page title={title!}>
      <section className="wrap inner-page">
        <Heading title={title!} />
        <div className="panel prose-block">
          <p>{description}</p>
          <ButtonLink to={page === "about" ? "/outlets" : "/menu"}>
            {page === "about" ? "Find a kitchen" : "Browse the menu"}
          </ButtonLink>
        </div>
      </section>
    </Page>
  );
}
export function Enquiry({ kind }: { kind: "Customer" | "Franchise" }) {
  const { addEnquiry, data } = useDemo();
  const title = kind === "Franchise" ? "Franchise enquiry" : "Contact us";
  return (
    <Page title={title}>
      <section className="wrap inner-page">
        <Heading
          title={title}
          subtitle={
            kind === "Franchise"
              ? "Tell us where you’d like to open a kitchen."
              : "Send a question about your order or leave feedback."
          }
        />
        {kind === "Customer" && data.settings?.supportEmail && (
          <p className="support-email">
            <a className="text-link" href={"mailto:" + data.settings.supportEmail}>
              {data.settings.supportEmail}
            </a>
          </p>
        )}
        <form
          className="panel form-stack"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            addEnquiry(
              kind,
              String(form.get("name")),
              String(form.get("contact")),
              String(form.get("message")),
            );
            event.currentTarget.reset();
            toast.success("Your demo enquiry has been sent.");
          }}
        >
          <label>
            Name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Email or phone
            <input name="contact" required maxLength={100} />
          </label>
          <label>
            Message
            <textarea name="message" required maxLength={800} rows={5} />
          </label>
          <button className="button primary">Send enquiry</button>
        </form>
      </section>
    </Page>
  );
}

function CartLines() {
  const { data, cart, changeCartQuantity } = useDemo();
  if (!cart.length) return <Empty>Your cart is empty.</Empty>;
  return (
    <div className="cart-lines">
      {cart.map((line) => {
        const item = data.products.find((product) => product.id === line.productId);
        return (
          <div className="cart-line" key={line.productId + line.portion}>
            {item && <img src={item.image} alt="" />}
            <span>
              <b>{item?.name ?? "Dish no longer available"}</b>
              <small>
                {line.portion} {item && "· " + rs(getPortionPrice(item, line.portion))}
              </small>
            </span>
            <div className="stepper">
              <button
                aria-label={"Decrease " + (item?.name ?? "dish")}
                onClick={() =>
                  changeCartQuantity(line.productId, line.portion, item ? line.quantity - 1 : 0)
                }
              >
                −
              </button>
              <span>{line.quantity}</span>
              <button
                aria-label={"Increase " + (item?.name ?? "dish")}
                disabled={!item}
                onClick={() => changeCartQuantity(line.productId, line.portion, line.quantity + 1)}
              >
                +
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
function Totals({ coupon }: { coupon?: string }) {
  const value = useDemo().calculateTotals(coupon);
  return (
    <dl className="totals">
      {[
        ["Subtotal", rs(value.subtotal)],
        ["Discount", "−" + rs(value.discount)],
        ["Delivery", rs(value.deliveryFee)],
        ["Total", rs(value.total)],
      ].map(([label, total]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{total}</dd>
        </div>
      ))}
    </dl>
  );
}
export function CartPage() {
  const { cart } = useDemo();
  return (
    <Page title="Your cart" privatePage>
      <section className="wrap inner-page">
        <Heading title="Your cart" />
        <div className="split">
          <div className="panel">
            <CartLines />
          </div>
          <aside className="panel">
            <h2>Order summary</h2>
            <Totals />
            <ButtonLink to={cart.length ? "/checkout" : "/menu"}>
              {cart.length ? "Go to checkout" : "Explore the menu"}
            </ButtonLink>
          </aside>
        </div>
      </section>
    </Page>
  );
}
export function Checkout() {
  const demo = useDemo();
  const shop = useShop();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState("");
  const [payment, setPayment] = useState<{
    customerName: string;
    phone: string;
    address: string;
  } | null>(null);
  const outletName = useOutletName();
  function complete(success: boolean) {
    if (!payment) return;
    if (!success) {
      demo.recordPaymentFailure(demo.calculateTotals(coupon).total);
      setPayment(null);
      toast.error("Demo payment failed. Your cart is ready for a retry.");
      return;
    }
    const result = demo.createOrder({ ...payment, pincode: demo.pincode, couponCode: coupon });
    if (result.ok) navigate("/confirmation/" + result.orderId);
    else {
      toast.error(result.error);
      setPayment(null);
    }
  }
  return (
    <Page title="Checkout" privatePage>
      <section className="wrap inner-page">
        <Heading title="Checkout" subtitle="Delivery details and simulated payment." />
        {!demo.cart.length ? (
          <Empty>
            Your cart is empty. <Link to="/menu">Browse menu</Link>
          </Empty>
        ) : (
          <div className="split">
            <form
              className="panel form-stack"
              onSubmit={(event) => {
                event.preventDefault();
                if (!demo.outletId) {
                  shop.locate();
                  return;
                }
                if (coupon.trim() && !demo.calculateTotals(coupon).couponValid) {
                  toast.error("Enter a valid promo code or clear the field.");
                  return;
                }
                const form = new FormData(event.currentTarget);
                setPayment({
                  customerName: String(form.get("name")),
                  phone: String(form.get("phone")),
                  address: String(form.get("address")),
                });
              }}
            >
              <h2>Delivery details</h2>
              <button type="button" className="button secondary" onClick={shop.locate}>
                <MapPin size={18} />
                {demo.outletId
                  ? outletName(demo.outletId) + " · " + demo.pincode
                  : "Choose delivery location"}
              </button>
              <label>
                Full name
                <input
                  name="name"
                  defaultValue={demo.user?.role === "customer" ? demo.user.name : ""}
                  placeholder="Demo Customer"
                  required
                />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  defaultValue={demo.user?.phone}
                  placeholder="9800000000"
                  required
                />
              </label>
              <label>
                Delivery address
                <textarea
                  name="address"
                  placeholder="Use a sample address"
                  defaultValue={demo.user?.addresses?.[0]}
                  required
                />
              </label>
              <label>
                Promo code
                <input
                  value={coupon}
                  placeholder="WELCOME20"
                  onChange={(event) => setCoupon(event.target.value)}
                />
              </label>
              <button className="button primary">Continue to demo payment</button>
            </form>
            <aside className="panel">
              <h2>Order summary</h2>
              <CartLines />
              <Totals coupon={coupon} />
            </aside>
          </div>
        )}
        <Dialog
          open={!!payment}
          onOpenChange={(open) => {
            if (!open) setPayment(null);
          }}
        >
          <DialogContent className="shop-dialog">
            <DialogTitle>Razorpay-style demo checkout</DialogTitle>
            <DialogDescription>
              Simulated transaction. No card or UPI details are collected.
            </DialogDescription>
            <h2>{rs(demo.calculateTotals(coupon).total)}</h2>
            <button className="button primary" onClick={() => complete(true)}>
              Simulate successful payment
            </button>
            <button className="button secondary" onClick={() => complete(false)}>
              Simulate payment failure
            </button>
          </DialogContent>
        </Dialog>
      </section>
    </Page>
  );
}
export function Confirmation() {
  const { id } = useParams();
  const order = useDemo().data.orders.find((item) => item.id === id);
  return (
    <Page title="Payment confirmation" privatePage>
      <section className="wrap inner-page">
        <div className="panel success-panel">
          {order ? (
            <>
              <span className="success-icon">
                <Check />
              </span>
              <h1>Order placed.</h1>
              <p>
                Simulated payment of {rs(order.total)} received for {order.id}.
              </p>
              <p>
                Tracking ID <strong>{order.trackingId}</strong>
              </p>
              <ButtonLink to={"/track/" + order.id}>Track your order</ButtonLink>
            </>
          ) : (
            <Empty>We couldn’t find that order.</Empty>
          )}
        </div>
      </section>
    </Page>
  );
}
export function Tracking() {
  const { id } = useParams();
  const { data } = useDemo();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const order = data.orders.find(
    (item) =>
      item.id.toLowerCase() === id?.toLowerCase() ||
      item.trackingId.toLowerCase() === id?.toLowerCase(),
  );
  const outletName = useOutletName();
  return (
    <Page title="Track order" privatePage>
      <section className="wrap inner-page">
        <Heading
          title="Track your order"
          subtitle="Follow your simulated order from the kitchen to your door."
        />
        <form
          className="inline-form tracking-search"
          onSubmit={(event) => {
            event.preventDefault();
            navigate("/track/" + encodeURIComponent(search.trim()));
          }}
        >
          <input
            required
            aria-label="Order or tracking ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Order ID or tracking ID"
          />
          <button className="button primary">Track</button>
        </form>
        {order ? (
          <div className="panel tracking-panel">
            <div className="section-head">
              <div>
                <h2>{order.id}</h2>
                <p>
                  {outletName(order.outletId)} · {order.trackingId}
                </p>
              </div>
              <span className="status">{order.status}</span>
            </div>
            {order.status === "Cancelled" ? (
              <p>This demo order was cancelled.</p>
            ) : (
              <ol className="timeline">
                {initialOrderStatuses.slice(0, -1).map((status, i) => {
                  const done = i <= initialOrderStatuses.indexOf(order.status);
                  return (
                    <motion.li
                      className={done ? "done" : ""}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.055 }}
                      key={status}
                    >
                      <span>{done ? <Check size={14} /> : <Clock size={14} />}</span>
                      {i === 0 ? "Order placed" : status}
                    </motion.li>
                  );
                })}
              </ol>
            )}
          </div>
        ) : (
          id && <Empty>Order or tracking ID not found.</Empty>
        )}
      </section>
    </Page>
  );
}

const roleLabels = { customer: "Customer", admin: "Super Admin", franchise: "Franchise" };
const roles = ["customer", "admin", "franchise"] as const;
export function Login({ registration = false }: { registration?: boolean }) {
  const demo = useDemo();
  const navigate = useNavigate();
  const [selected, setSelected] = useState("hadapsar");
  const [reset, setReset] = useState(false);
  const [role, setRole] = useState<DemoRole>("admin");
  const email = role === "franchise" ? outletEmail(selected) : credentials[role];
  const enter = (target: DemoRole) => {
    demo.loginDemo(target, selected);
    navigate(target === "customer" ? "/account" : "/" + target);
  };
  return (
    <Page title={registration ? "Registration" : "Demo login"} privatePage>
      <section className="wrap inner-page">
        <Heading
          title={registration ? "Create a demo account" : "Choose your demo access"}
          subtitle="Each role shares order data in this browser. Use only sample information."
        />
        {!registration && (
          <div className="role-grid">
            {roles.map((item) => (
              <article className="panel role-card" key={item}>
                <Store size={26} />
                <h2>{roleLabels[item]}</h2>
                <p>
                  {
                    {
                      customer: "Order favourites and track delivery.",
                      admin: "Manage franchises, menus and live orders.",
                      franchise: "Run an outlet and manage kitchen orders.",
                    }[item]
                  }
                </p>
                {item === "franchise" && (
                  <label>
                    Outlet
                    <select
                      aria-label="Franchise outlet"
                      value={selected}
                      onChange={(event) => setSelected(event.target.value)}
                    >
                      {demo.data.outlets.map((outlet) => (
                        <option key={outlet.id} value={outlet.id}>
                          {outlet.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button className="button primary" onClick={() => enter(item)}>
                  Open {roleLabels[item]} <ArrowUpRight size={16} />
                </button>
              </article>
            ))}
          </div>
        )}
        <form
          className="panel form-stack top-gap"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const entered = String(form.get("email")).trim().toLowerCase();
            if (registration) {
              if (
                demo.registerCustomer(String(form.get("name")), entered, String(form.get("phone")))
              )
                navigate("/account");
              else toast.error("This email is already used in the demo.");
            } else if (String(form.get("password")) !== credentials.password)
              toast.error("Check the demo email and password.");
            else if (entered === email) enter(role);
            else if (role === "customer" && demo.loginCustomer(entered)) navigate("/account");
            else toast.error("Check the demo email and password.");
          }}
        >
          <h2>{registration ? "Customer registration" : "Sign in with demo credentials"}</h2>
          {registration ? (
            <>
              <label>
                Name
                <input name="name" required />
              </label>
              <label>
                Phone
                <input name="phone" required type="tel" />
              </label>
            </>
          ) : (
            <>
              <label>
                Role
                <select value={role} onChange={(event) => setRole(event.target.value as DemoRole)}>
                  {roles.map((item) => (
                    <option key={item} value={item}>
                      {roleLabels[item]}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                <code>{email}</code> · <code>{credentials.password}</code>
              </p>
            </>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              placeholder={registration ? "name@example.com" : email}
            />
          </label>
          {!registration && (
            <label>
              Demo password
              <input name="password" type="password" required />
            </label>
          )}
          <button className="button primary">{registration ? "Create account" : "Sign in"}</button>
          <Link className="text-link" to={registration ? "/login" : "/register"}>
            {registration ? "Back to demo login" : "Register a demo customer"}
          </Link>
        </form>
        {!registration && (
          <button className="button secondary top-gap" onClick={() => setReset(true)}>
            Reset Demo Data
          </button>
        )}
        <Dialog open={reset} onOpenChange={setReset}>
          <DialogContent className="shop-dialog">
            <DialogTitle>Reset demo data?</DialogTitle>
            <DialogDescription>
              This clears your demo session and restores the sample records in this browser.
            </DialogDescription>
            <button
              className="button primary"
              onClick={() => {
                demo.resetDemoData();
                setReset(false);
                toast.success("Demo reset.");
              }}
            >
              Reset now
            </button>
          </DialogContent>
        </Dialog>
      </section>
    </Page>
  );
}

export function Account() {
  const demo = useDemo();
  const shop = useShop();
  const outletName = useOutletName();
  const { tab = "overview" } = useParams();
  if (!demo.ready)
    return (
      <section className="wrap inner-page">
        <div className="skeleton-block" aria-label="Loading account" />
      </section>
    );
  if (demo.user?.role !== "customer") return <Navigate to="/login" replace />;
  const user = demo.user;
  const orders = demo.data.orders.filter((order) =>
    order.customerId
      ? order.customerId === user.customerId
      : order.phone === user.phone || order.customerName === user.name,
  );
  const active = orders.filter((order) => !["Delivered", "Cancelled"].includes(order.status));
  const tabs = ["overview", "profile", "addresses", "active", "orders", "notifications", "support"];
  const entries = tab === "active" ? active : tab === "overview" ? orders.slice(0, 3) : orders;
  return (
    <Page title="Customer account" privatePage>
      <section className="wrap inner-page">
        <div className="ops-overview-header customer-overview-header">
          <Heading
            title={"Hello, " + user.name}
            subtitle="Your Sam’s Chinese Hut account"
            action={
              <button className="button secondary" onClick={demo.logoutDemo}>
                Log out
              </button>
            }
          />
          <div className="ops-overview-actions">
            <ButtonLink to="/menu">Explore the menu</ButtonLink>
            <Link className="button secondary" to="/account/orders">
              View orders
            </Link>
          </div>
        </div>
        <nav className="chips account-nav">
          {tabs.map((item) => (
            <NavLink
              className={"chip " + (item === tab ? "selected" : "")}
              key={item}
              to={"/account/" + item}
            >
              {item}
            </NavLink>
          ))}
        </nav>
        {tab === "overview" && (
          <div className="role-grid">
            {[
              [orders.length, "Total orders"],
              [active.length, "Active orders"],
              [
                rs(
                  orders
                    .filter((order) => order.paymentStatus === "Demo paid")
                    .reduce((sum, order) => sum + order.total, 0),
                ),
                "Demo spend",
              ],
            ].map(([value, label]) => (
              <article className="panel metric" key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        )}
        {["overview", "orders", "active"].includes(tab) &&
          (entries.length ? (
            entries.map((order) => (
              <article className="panel account-order" key={order.id}>
                <div className="section-head">
                  <div>
                    <h3>
                      {order.id} · {outletName(order.outletId)}
                    </h3>
                    <p>
                      {dateLabel(order.createdAt)} · {rs(order.total)}
                    </p>
                  </div>
                  <span className="status">{order.status}</span>
                </div>
                <p>{order.items.map((item) => item.quantity + " × " + item.name).join(", ")}</p>
                <div className="chips">
                  <Link className="chip" to={"/track/" + order.id}>
                    Track order
                  </Link>
                  <button
                    className="chip"
                    onClick={() =>
                      downloadFile(
                        order.id + "-invoice.txt",
                        [
                          "Sam’s Chinese Hut — SAMPLE INVOICE",
                          order.id,
                          dateLabel(order.createdAt),
                          ...order.items.map(
                            (item) =>
                              item.quantity +
                              " × " +
                              item.name +
                              " — " +
                              rs(item.price * item.quantity),
                          ),
                          "Total " + rs(order.total),
                          order.paymentStatus,
                        ].join("\n"),
                      )
                    }
                  >
                    Download invoice
                  </button>
                  <button
                    className="chip"
                    onClick={() => {
                      if (!demo.outletId) {
                        shop.locate();
                        return;
                      }
                      const added = order.items.filter((item) =>
                        demo.addToCart(item.productId, item.portion, item.quantity),
                      ).length;
                      if (added) {
                        toast.success(added + " of " + order.items.length + " dishes added");
                        shop.cart();
                      } else toast.error("These dishes are unavailable at the selected outlet.");
                    }}
                  >
                    Reorder
                  </button>
                </div>
              </article>
            ))
          ) : (
            <Empty>
              There are no orders to show. <Link to="/menu">Browse the menu</Link>
            </Empty>
          ))}
        {tab === "profile" && (
          <form
            className="panel form-stack"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              demo.updateCustomer(String(form.get("name")), String(form.get("phone")));
              toast.success("Saved");
            }}
          >
            <label>
              Name
              <input name="name" defaultValue={user.name} required />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" defaultValue={user.phone} />
            </label>
            <button className="button primary">Save changes</button>
          </form>
        )}
        {tab === "addresses" && (
          <div className="panel form-stack">
            {user.addresses?.map((address) => (
              <div className="inline-form" key={address}>
                <span>{address}</span>
                <button
                  className="chip"
                  onClick={() =>
                    demo.setAddresses((user.addresses ?? []).filter((entry) => entry !== address))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const address = String(form.get("address")).trim();
                if (address) demo.setAddresses([...new Set([address, ...(user.addresses ?? [])])]);
                event.currentTarget.reset();
              }}
            >
              <label>
                New delivery address
                <textarea name="address" required />
              </label>
              <button className="button primary">Save address</button>
            </form>
          </div>
        )}
        {tab === "notifications" &&
          (orders.length ? (
            orders.slice(0, 12).map((order) => (
              <p className="panel account-order" key={order.id}>
                <Link to={"/track/" + order.id}>{order.id}</Link> · {order.status}
              </p>
            ))
          ) : (
            <Empty>No order notifications yet.</Empty>
          ))}
        {tab === "support" && (
          <div className="panel">
            <ButtonLink to="/contact">Send a support enquiry</ButtonLink>
          </div>
        )}
        {!tabs.includes(tab) && <Empty>Account page not found.</Empty>}
      </section>
    </Page>
  );
}
