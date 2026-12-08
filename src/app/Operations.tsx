import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Navigate, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  Bell,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Flame,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Settings,
  Store,
  Sun,
  Truck,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  biryaniImage,
  heroImage,
  initialOrderStatuses,
  useDemo,
  type DemoData,
  type DemoOrder,
  type FoodItem,
  type Outlet,
  type OrderStatus,
} from "../lib/demo-store";
import { Brand, dateLabel, Empty, exportCsv, Heading, Page, rs, useOutletName } from "./shared";

type Role = "admin" | "franchise";
const adminNav = [
  ["overview", "Dashboard Overview", LayoutDashboard],
  ["customers", "Customer Management", Users],
  ["outlets", "Franchise Management", Store],
  ["categories", "Category Management", Utensils],
  ["menu", "Food Menu Management", Utensils],
  ["assignments", "Franchise Menu Assignment", ClipboardList],
  ["orders", "All Orders", ClipboardList],
  ["live", "Live Order Board", Activity],
  ["payments", "Payment Management", CreditCard],
  ["delivery", "Delivery Management", Truck],
  ["pincodes", "Serviceable Pincodes", MapPin],
  ["coupons", "Offers and Coupons", Flame],
  ["revenue", "Franchise Revenue", ChartNoAxesCombined],
  ["reports", "Reports and Analytics", ChartNoAxesCombined],
  ["customer-enquiries", "Customer Enquiries", Users],
  ["franchise-enquiries", "Franchise Enquiries", Store],
  ["banners", "Banner Management", LayoutDashboard],
  ["notifications", "Notifications", Bell],
  ["roles", "User Roles and Permissions", Users],
  ["settings", "Website Settings", Settings],
] as const;
const franchiseNav = [
  ["overview", "Outlet dashboard", LayoutDashboard],
  ["incoming", "Incoming orders", Bell],
  ["kitchen", "Active kitchen", Flame],
  ["menu", "Assigned menu", Utensils],
  ["delivery", "Delivery management", Truck],
  ["payments", "Payment records", CreditCard],
  ["reports", "Sales reports", ChartNoAxesCombined],
  ["orders", "Order history", ClipboardList],
  ["hours", "Operating hours", Clock],
  ["notifications", "Notifications", Bell],
  ["settings", "Outlet profile", Settings],
] as const;

export function Operations({ role }: { role: Role }) {
  const demo = useDemo();
  const { section = "overview" } = useParams();
  const nav = role === "admin" ? adminNav : franchiseNav;
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("sch-theme") === "dark");
  const outlet =
    role === "franchise"
      ? demo.data.outlets.find((item) => item.id === demo.user?.outletId)
      : undefined;
  const current = nav.find(([key]) => key === section);
  const title = current?.[1] ?? "Page not found";
  const orders =
    role === "admin"
      ? demo.data.orders
      : demo.data.orders.filter((order) => outlet && order.outletId === outlet.id);
  useEffect(() => {
    localStorage.setItem("sch-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    setMobile(false);
    window.scrollTo(0, 0);
  }, [section]);
  if (!demo.ready)
    return (
      <Page title="Loading dashboard" privatePage>
        <div className="ops-loading skeleton-block" />
      </Page>
    );
  if (demo.user?.role !== role) return <Navigate to="/login" replace />;
  return (
    <Page title={title} privatePage>
      <div className={"ops " + role + (dark ? " ops-dark" : "") + (collapsed ? " collapsed" : "")}>
        {mobile && (
          <button
            className="ops-overlay"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          />
        )}
        <aside className={"ops-sidebar " + (mobile ? "shown" : "")}>
          <div className="ops-brand">
            <Brand />
            <button
              className="icon-button collapse-button"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            </button>
          </div>
          <small className="ops-label">
            {role === "admin" ? "SUPER ADMIN" : "KITCHEN OPERATIONS"}
          </small>
          <nav aria-label={role === "admin" ? "Admin navigation" : "Franchise navigation"}>
            {nav.map(([id, label, Icon]) => (
              <NavLink
                key={id}
                to={"/" + role + (id === "overview" ? "" : "/" + id)}
                end
                title={label}
              >
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <button className="ops-logout" onClick={demo.logoutDemo}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </aside>
        <div className="ops-main">
          <header className="ops-header">
            <button
              className="icon-button mobile-ops-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>
            <span className="ops-breadcrumb">
              {role === "admin" ? "Business workspace" : outlet?.name + " kitchen"}
            </span>
            <div className="header-actions">
              <Link
                className="icon-button"
                to={"/" + role + "/notifications"}
                aria-label="Notifications"
              >
                <Bell size={19} />
              </Link>
              <button
                className="icon-button"
                onClick={() => setDark(!dark)}
                aria-label={dark ? "Light mode" : "Dark mode"}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <Link className="ops-switch" to="/login">
                Switch role <ArrowUpRight size={15} />
              </Link>
            </div>
          </header>
          <main className="ops-content">
            <motion.div key={section} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
              <div className={section === "overview" ? "ops-overview-header" : undefined}>
                <Heading
                  title={title}
                  subtitle={
                    role === "admin"
                      ? "Sam’s Chinese Hut · Franchise operations"
                      : (outlet?.area ?? "Outlet") + " · Demo kitchen"
                  }
                  action={
                    outlet && (
                      <button
                        className={"button " + (outlet.isOpen ? "secondary" : "primary")}
                        onClick={() => demo.toggleOutletOpen(outlet.id)}
                      >
                        <Store size={17} />{" "}
                        {outlet.isOpen ? "Outlet open · Close" : "Outlet closed · Open"}
                      </button>
                    )
                  }
                />
                {section === "overview" && (
                  <div className="ops-overview-actions">
                    <Link
                      className="button primary"
                      to={role === "admin" ? "/admin/live" : "/franchise/kitchen"}
                    >
                      {role === "admin" ? "Open live board" : "Open kitchen"}{" "}
                      <ArrowUpRight size={16} />
                    </Link>
                    <Link
                      className="button secondary"
                      to={role === "admin" ? "/admin/reports" : "/franchise/incoming"}
                    >
                      {role === "admin" ? "View reports" : "Incoming orders"}
                    </Link>
                  </div>
                )}
              </div>
              {role === "franchise" && !outlet ? (
                <Empty>Your assigned outlet is unavailable.</Empty>
              ) : current ? (
                <Section
                  key={section}
                  section={section}
                  role={role}
                  orders={orders}
                  outlet={outlet}
                />
              ) : (
                <Empty>This dashboard page could not be found.</Empty>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </Page>
  );
}

function Section({
  section,
  role,
  orders,
  outlet,
}: {
  section: string;
  role: Role;
  orders: DemoOrder[];
  outlet: Outlet | undefined;
}) {
  const demo = useDemo();
  const outletName = useOutletName();
  switch (section) {
    case "overview":
      return <Overview orders={orders} role={role} />;
    case "reports":
    case "revenue":
      return <Reports orders={orders} franchise={role === "franchise"} />;
    case "live":
    case "incoming":
    case "kitchen":
      return <Board orders={orders} section={section} />;
    case "orders":
      return <Orders orders={orders} admin={role === "admin"} />;
    case "payments":
      return (
        <Records
          columns={["Order / Payment", "Outlet", "Status", "Amount", "Recorded"]}
          filters={["Demo paid", "Refunded", "Failed"]}
          rows={[
            ...orders.map((order) => ({
              id: order.id,
              cells: [
                order.id,
                outletName(order.outletId),
                order.paymentStatus,
                rs(order.total),
                dateLabel(order.createdAt),
              ],
              filter: order.paymentStatus,
            })),
            ...(demo.data.failedPayments ?? [])
              .filter((payment) => role === "admin" || payment.outletId === outlet?.id)
              .map((payment) => ({
                id: payment.id,
                cells: [
                  "PAY-" + payment.id.slice(0, 8),
                  outletName(payment.outletId),
                  "Failed",
                  rs(payment.total),
                  dateLabel(payment.createdAt),
                ],
                filter: "Failed",
              })),
          ]}
        />
      );
    case "delivery":
      return (
        <Orders
          orders={orders.filter((order) =>
            ["Ready for Pickup", "Out for Delivery", "Delivered"].includes(order.status),
          )}
          delivery
          admin={role === "admin"}
        />
      );
    case "notifications":
      return (
        <div className="notification-list">
          {orders
            .slice()
            .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt))
            .slice(0, 18)
            .map((order) => (
              <article className="panel" key={order.id}>
                <Bell size={19} />
                <div>
                  <b>
                    {order.id} · {order.status}
                  </b>
                  <p>
                    {outletName(order.outletId)} · {dateLabel(order.updatedAt ?? order.createdAt)}
                  </p>
                </div>
                <Link className="text-link" to={"/track/" + order.id}>
                  Track <ArrowUpRight size={15} />
                </Link>
              </article>
            ))}
          {!orders.length && <Empty>No outlet notifications yet.</Empty>}
        </div>
      );
    case "assignments":
      return <Assignments />;
    case "menu":
      return outlet ? <OutletMenu outlet={outlet} /> : <Management section="menu" />;
    case "hours":
      return outlet ? <OutletProfile outlet={outlet} hours /> : null;
    case "settings":
      return outlet ? <OutletProfile outlet={outlet} /> : <SettingsForm />;
    default:
      return <Management section={section} />;
  }
}

const paid = (orders: DemoOrder[]) =>
  orders
    .filter((order) => order.paymentStatus === "Demo paid")
    .reduce((sum, order) => sum + order.total, 0);
const pending = (orders: DemoOrder[]) =>
  orders.filter((order) => !["Delivered", "Cancelled"].includes(order.status));
function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Activity;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      className="panel metric"
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="metric-icon">
        <Icon size={19} />
      </span>
      <small>{label}</small>
      <strong>{value}</strong>
    </motion.article>
  );
}
function Overview({ orders, role }: { orders: DemoOrder[]; role: Role }) {
  const { data } = useDemo();
  const incoming = orders.filter((order) => order.status === "New Orders");
  return (
    <>
      <div className="metrics">
        <Metric label="Total revenue" value={rs(paid(orders))} icon={ChartNoAxesCombined} />
        <Metric label="Total orders" value={orders.length} icon={ClipboardList} />
        {role === "admin" && (
          <>
            <Metric label="Customers" value={data.customers.length} icon={Users} />
            <Metric
              label="Active franchises"
              value={data.outlets.filter((item) => item.isOpen).length}
              icon={Store}
            />
          </>
        )}
        <Metric label="Pending orders" value={pending(orders).length} icon={Clock} />
        <Metric
          label="Completed orders"
          value={orders.filter((order) => order.status === "Delivered").length}
          icon={Truck}
        />
        <Metric
          label="Cancelled orders"
          value={orders.filter((order) => order.status === "Cancelled").length}
          icon={Activity}
        />
      </div>
      <Reports orders={orders} franchise={role === "franchise"} />
      <div className="overview-grid top-gap">
        <div className="panel">
          <div className="section-head">
            <h2>Live incoming orders</h2>
            <Link
              className="text-link"
              to={role === "admin" ? "/admin/live" : "/franchise/incoming"}
            >
              Open board <ArrowUpRight size={15} />
            </Link>
          </div>
          {incoming.slice(0, 4).map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {!incoming.length && <Empty>No incoming orders.</Empty>}
        </div>
        <div className="panel">
          <h2>Recent transactions</h2>
          <Records
            rows={orders.slice(0, 5).map((order) => ({
              id: order.id,
              cells: [order.id, order.paymentStatus, rs(order.total)],
            }))}
            columns={["Order", "Payment", "Amount"]}
            compact
          />
        </div>
      </div>
    </>
  );
}

function Reports({ orders, franchise }: { orders: DemoOrder[]; franchise: boolean }) {
  const { data } = useDemo();
  const [period, setPeriod] = useState("Weekly");
  const reduce = useReducedMotion();
  const reference = new Date();
  const count = period === "Daily" ? 8 : period === "Weekly" ? 7 : 6;
  const series = Array.from({ length: count }, (_, i) => {
    const offset = i - count + 1;
    const from = new Date(reference);
    if (period === "Daily") from.setHours(reference.getHours() + offset * 3, 0, 0, 0);
    else if (period === "Weekly") {
      from.setDate(reference.getDate() + offset);
      from.setHours(0, 0, 0, 0);
    } else {
      from.setDate(1);
      from.setMonth(reference.getMonth() + offset);
      from.setHours(0, 0, 0, 0);
    }
    const to = new Date(from);
    if (period === "Daily") to.setHours(to.getHours() + 3);
    else if (period === "Weekly") to.setDate(to.getDate() + 1);
    else to.setMonth(to.getMonth() + 1);
    const label = from.toLocaleDateString(
      "en-IN",
      period === "Monthly" ? { month: "short" } : { month: "short", day: "numeric" },
    );
    return {
      name: period === "Daily" ? from.toLocaleTimeString("en-IN", { hour: "numeric" }) : label,
      revenue: paid(
        orders.filter((order) => {
          const stamp = new Date(order.createdAt);
          return stamp >= from && stamp < to;
        }),
      ),
    };
  });
  const outlets = data.outlets.map((outlet) => ({
    name: outlet.name,
    revenue: paid(orders.filter((order) => order.outletId === outlet.id)),
  }));
  const quantities = new Map<string, number>();
  for (const order of orders.filter((entry) => entry.paymentStatus === "Demo paid"))
    for (const item of order.items)
      quantities.set(item.name, (quantities.get(item.name) ?? 0) + item.quantity);
  const popular = [...quantities].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return (
    <div className="report-grid top-gap">
      <article className="panel chart-panel">
        <div className="section-head">
          <div>
            <h2>Revenue trend</h2>
            <p>Simulated paid orders</p>
          </div>
          <select
            aria-label="Revenue period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option>Daily</option>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>
        </div>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <defs>
                <linearGradient id="sales-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-accent, #a8480e)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--chart-accent, #a8480e)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis
                width={49}
                tickFormatter={(value) =>
                  value >= 1000 ? "₹" + Math.round(value / 1000) + "k" : "₹" + value
                }
                tickLine={false}
                axisLine={false}
              />
              <Tooltip formatter={(value: number) => rs(value)} />
              <Area
                dataKey="revenue"
                type="monotone"
                stroke="var(--chart-accent, #a8480e)"
                strokeWidth={3}
                fill="url(#sales-fill)"
                isAnimationActive={!reduce}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <button
          className="chip"
          onClick={() =>
            exportCsv("revenue.csv", [
              ["Period", "Revenue"],
              ...series.map((entry) => [entry.name, String(entry.revenue)]),
            ])
          }
        >
          <Download size={15} /> Export revenue
        </button>
      </article>
      {!franchise && (
        <article className="panel chart-panel">
          <h2>Franchise comparison</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outlets} layout="vertical">
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={(value: number) => rs(value)} />
                <Bar
                  dataKey="revenue"
                  fill="var(--chart-accent, #a8480e)"
                  radius={[0, 6, 6, 0]}
                  isAnimationActive={!reduce}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <button
            className="chip"
            onClick={() =>
              exportCsv("franchise-revenue.csv", [
                ["Outlet", "Revenue"],
                ...outlets.map((item) => [item.name, String(item.revenue)]),
              ])
            }
          >
            <Download size={15} /> Export outlets
          </button>
        </article>
      )}
      <article className="panel popular-panel">
        <h2>Popular food items</h2>
        {popular.map(([name, quantity], i) => (
          <div className="popular-row" key={name}>
            <span>{i + 1}</span>
            <b>{name}</b>
            <small>{quantity} sold</small>
          </div>
        ))}
        {!popular.length && <p>No paid food orders yet.</p>}
      </article>
    </div>
  );
}

const advanceLabels: Partial<Record<OrderStatus, string>> = {
  "New Orders": "Accept order",
  Accepted: "Start preparing",
  Preparing: "Mark ready",
  "Ready for Pickup": "Dispatch",
  "Out for Delivery": "Mark delivered",
};
function OrderCard({ order }: { order: DemoOrder }) {
  const outletName = useOutletName();
  const { updateOrderStatus, user } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(Date.now());
  const next = initialOrderStatuses[initialOrderStatuses.indexOf(order.status) + 1];
  const action = advanceLabels[order.status];
  useEffect(() => {
    if (order.status !== "Preparing") return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [order.status]);
  const elapsed = Math.max(
    0,
    Math.floor((now - Date.parse(order.updatedAt ?? order.createdAt)) / 1000),
  );
  return (
    <article className="order-card">
      <div className="section-head">
        <div>
          <h3>{order.id}</h3>
          <small>
            {outletName(order.outletId)} · {order.customerName}
          </small>
        </div>
        <strong>{rs(order.total)}</strong>
      </div>
      <ul>
        {order.items.map((item) => (
          <li key={item.productId + item.portion}>
            {item.quantity} × {item.name} · {item.portion}
          </li>
        ))}
      </ul>
      {order.status === "Preparing" && (
        <p className="timer">
          <Clock size={15} /> {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}{" "}
          preparing
        </p>
      )}
      <div className="chips">
        {action && next && (
          <button className="button primary" onClick={() => updateOrderStatus(order.id, next)}>
            {action}
          </button>
        )}
        {(order.status === "New Orders" || (user?.role === "admin" && action)) && (
          <button className="chip" onClick={() => setConfirm(true)}>
            {user?.role === "admin" ? "Cancel" : "Reject"}
          </button>
        )}
        <Link className="chip" to={"/track/" + order.id}>
          Track
        </Link>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="shop-dialog">
          <DialogTitle>Cancel {order.id}?</DialogTitle>
          <DialogDescription>
            This updates tracking and marks the demo payment refunded.
          </DialogDescription>
          <button
            className="button primary"
            onClick={() => {
              updateOrderStatus(order.id, "Cancelled");
              setConfirm(false);
            }}
          >
            Confirm cancellation
          </button>
        </DialogContent>
      </Dialog>
    </article>
  );
}
function Board({ orders, section }: { orders: DemoOrder[]; section: string }) {
  const statuses =
    section === "incoming"
      ? initialOrderStatuses.slice(0, 1)
      : section === "kitchen"
        ? initialOrderStatuses.slice(1, 5)
        : initialOrderStatuses.slice(0, 6);
  const [search, setSearch] = useState("");
  return (
    <>
      <div className="filterbar">
        <input
          aria-label="Search board"
          placeholder="Search order or customer"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <div className={"kanban " + (section === "live" ? "" : "kitchen-board")}>
        {statuses.map((status) => {
          const column = orders.filter(
            (order) =>
              order.status === status &&
              (order.id + " " + order.customerName).toLowerCase().includes(search.toLowerCase()),
          );
          return (
            <section className="kanban-column" key={status}>
              <h2>
                {status} <span>{column.length}</span>
              </h2>
              {column.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
              {!column.length && <p>No orders</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}

function Orders({
  orders,
  admin,
  delivery = false,
}: {
  orders: DemoOrder[];
  admin: boolean;
  delivery?: boolean;
}) {
  const outletName = useOutletName();
  const [selected, setSelected] = useState("");
  const order = orders.find((entry) => entry.id === selected);
  return (
    <>
      <Records
        columns={
          delivery
            ? ["Order", "Tracking ID", "Outlet", "Address", "Status"]
            : ["Order", "Customer", "Outlet", "Status", "Total"]
        }
        filters={initialOrderStatuses}
        rows={orders.map((entry) => ({
          id: entry.id,
          filter: entry.status,
          cells: delivery
            ? [entry.id, entry.trackingId, outletName(entry.outletId), entry.address, entry.status]
            : [
                entry.id,
                entry.customerName,
                outletName(entry.outletId),
                entry.status,
                rs(entry.total),
              ],
          action: (
            <button className="chip" onClick={() => setSelected(entry.id)}>
              {admin || delivery ? "Manage" : "Details"}
            </button>
          ),
        }))}
      />
      <Dialog
        open={!!order}
        onOpenChange={(open) => {
          if (!open) setSelected("");
        }}
      >
        <DialogContent className="shop-dialog">
          <DialogTitle>Order {order?.id}</DialogTitle>
          <DialogDescription>
            {order?.status} · {order?.address} · {order?.pincode}
          </DialogDescription>
          {order && <OrderCard order={order} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

type RecordsRow = { id: string; cells: string[]; filter?: string; action?: ReactNode };
function Records({
  columns,
  rows,
  filters,
  add,
  compact = false,
}: {
  columns: string[];
  rows: RecordsRow[];
  filters?: readonly string[];
  add?: () => void;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const shown = rows.filter(
    (row) =>
      (!filter || row.filter === filter) &&
      row.cells.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const size = 10;
  const pageCount = Math.max(1, Math.ceil(shown.length / size));
  const index = Math.min(page, pageCount - 1);
  const actions = rows.some((row) => row.action);
  return (
    <div className={compact ? "records" : "records panel"}>
      {!compact && (
        <div className="filterbar table-tools">
          <input
            aria-label="Search records"
            placeholder="Search records"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
          {filters && (
            <select
              aria-label="Filter records"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPage(0);
              }}
            >
              <option value="">All statuses</option>
              {filters.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          )}
          <button
            className="button secondary"
            onClick={() =>
              exportCsv("sam-chinese-hut.csv", [columns, ...shown.map((row) => row.cells)])
            }
          >
            <Download size={16} /> CSV
          </button>
          {add && (
            <button className="button primary" onClick={add}>
              + Add record
            </button>
          )}
        </div>
      )}
      {shown.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {columns.map((label) => (
                  <th key={label}>{label}</th>
                ))}
                {actions && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {shown.slice(index * size, (index + 1) * size).map((row) => (
                <tr key={row.id}>
                  {row.cells.map((value, i) => (
                    <td key={i}>{value}</td>
                  ))}
                  {actions && <td>{row.action}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>No matching records.</Empty>
      )}
      {!compact && (
        <div className="pagination">
          <span>
            {shown.length} records · Page {index + 1} of {pageCount}
          </span>
          <button
            className="icon-button"
            aria-label="Previous page"
            disabled={index === 0}
            onClick={() => setPage(index - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="icon-button"
            aria-label="Next page"
            disabled={index + 1 === pageCount}
            onClick={() => setPage(index + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

type Field = {
  key: string;
  label: string;
  type?: "number" | "email" | "check" | "textarea" | "url";
  choices?: string[];
  min?: number;
  max?: number;
};
type Editable = { id: string; values: Record<string, string | number | boolean>; filter?: string };
type EditorConfig = {
  fields: Field[];
  rows: Editable[];
  defaults?: Editable["values"];
  save: (id: string, values: Editable["values"]) => string | void;
  remove?: (id: string) => string | void;
  filters?: string[];
};
const field = (key: string, label: string, settings: Omit<Field, "key" | "label"> = {}): Field => ({
  key,
  label,
  ...settings,
});
const str = (value: unknown) => String(value ?? "").trim();
const numeric = (value: unknown) => Number(value) || 0;
const freshId = () => crypto.randomUUID();
const replace = <T extends { id: string }>(rows: T[], row: T) =>
  rows.some((entry) => entry.id === row.id)
    ? rows.map((entry) => (entry.id === row.id ? row : entry))
    : [...rows, row];
const baseCategories = [
  { id: "chinese", name: "Chinese" },
  { id: "biryani", name: "Biryani" },
];
const roleSamples = [
  { id: "admin", name: "Super Admin", permissions: "All operations" },
  { id: "customer", name: "Customer", permissions: "Own account and orders" },
  { id: "franchise", name: "Franchise", permissions: "Assigned outlet operations" },
];

function editorFor(
  section: string,
  data: DemoData,
  edit: (update: (data: DemoData) => DemoData) => void,
): EditorConfig | undefined {
  const categories = data.categories ?? baseCategories;
  switch (section) {
    case "customers":
      return {
        fields: [
          field("name", "Name"),
          field("email", "Email", { type: "email" }),
          field("phone", "Phone"),
        ],
        rows: data.customers.map((item) => ({
          id: item.id,
          values: { name: item.name, email: item.email, phone: item.phone },
        })),
        save: (id, v) => {
          if (
            data.customers.some(
              (item) =>
                item.id !== id && item.email.toLowerCase() === str(v["email"]).toLowerCase(),
            )
          )
            return "That email is already in use.";
          edit((current) => ({
            ...current,
            customers: replace(current.customers, {
              orders: 0,
              spend: 0,
              ...current.customers.find((item) => item.id === id),
              id,
              name: str(v["name"]),
              email: str(v["email"]),
              phone: str(v["phone"]),
            }),
          }));
          return undefined;
        },
        remove: (id) =>
          edit((current) => ({
            ...current,
            customers: current.customers.filter((item) => item.id !== id),
          })),
      };
    case "outlets":
    case "pincodes":
      return {
        fields:
          section === "pincodes"
            ? [field("name", "Outlet"), field("pincodes", "Serviceable pincodes")]
            : [
                field("name", "Outlet name"),
                field("area", "Area"),
                field("pincodes", "Serviceable pincodes"),
                field("eta", "Delivery estimate"),
                field("openingHours", "Operating hours"),
                field("isOpen", "Open", { type: "check" }),
              ],
        defaults: { isOpen: true, eta: "25–40 min", openingHours: "11:00 am – 11:00 pm" },
        rows: data.outlets.map((item) => ({
          id: item.id,
          values: {
            name: item.name,
            area: item.area,
            pincodes: item.pincodes.join(", "),
            eta: item.eta,
            openingHours: item.openingHours,
            isOpen: item.isOpen,
          },
          filter: item.isOpen ? "Open" : "Closed",
        })),
        filters: ["Open", "Closed"],
        save: (id, v) => {
          const pincodes = [
            ...new Set(
              str(v["pincodes"])
                .split(/[\s,]+/)
                .filter(Boolean),
            ),
          ];
          if (!pincodes.length || pincodes.some((code) => !/^\d{6}$/.test(code)))
            return "Enter six-digit pincodes separated by commas.";
          edit((current) => ({
            ...current,
            outlets: replace(current.outlets, {
              area: "Pune",
              eta: "25–40 min",
              rating: "4.8",
              isOpen: true,
              openingHours: "11:00 am – 11:00 pm",
              menuProductIds: current.products.map((item) => item.id),
              ...current.outlets.find((item) => item.id === id),
              id,
              name: str(v["name"]),
              pincodes,
              ...(section === "outlets"
                ? {
                    area: str(v["area"]),
                    eta: str(v["eta"]),
                    openingHours: str(v["openingHours"]),
                    isOpen: Boolean(v["isOpen"]),
                  }
                : {}),
            }),
          }));
          return undefined;
        },
        remove: (id) => {
          if (data.orders.some((order) => order.outletId === id))
            return "Close this outlet to retain its existing order records.";
          edit((current) => ({
            ...current,
            outlets: current.outlets.filter((item) => item.id !== id),
          }));
          return undefined;
        },
      };
    case "categories":
      return {
        fields: [field("name", "Category name")],
        rows: categories.map((item) => ({ id: item.id, values: item })),
        save: (id, v) => {
          const name = str(v["name"]);
          if (
            categories.some(
              (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
            )
          )
            return "That category already exists.";
          const previous = categories.find((item) => item.id === id)?.name;
          edit((current) => ({
            ...current,
            categories: replace(current.categories ?? baseCategories, { id, name }),
            products: current.products.map((item) =>
              item.category === previous ? { ...item, category: name } : item,
            ),
          }));
          return undefined;
        },
        remove: (id) => {
          if (
            data.products.some(
              (item) => item.category === categories.find((category) => category.id === id)?.name,
            )
          )
            return "Move the dishes to another category first.";
          edit((current) => ({
            ...current,
            categories: (current.categories ?? baseCategories).filter((item) => item.id !== id),
          }));
          return undefined;
        },
      };
    case "menu":
      return {
        fields: [
          field("name", "Dish name"),
          field("category", "Category", { choices: categories.map((item) => item.name) }),
          field("price", "Price", { type: "number", min: 1 }),
          field("regularPrice", "Regular price", { type: "number", min: 1 }),
          field("veg", "Vegetarian", { type: "check" }),
          field("available", "Available", { type: "check" }),
          field("spicy", "Spice", { choices: ["Mild", "Medium", "Hot"] }),
          field("description", "Description", { type: "textarea" }),
        ],
        defaults: {
          category: categories[0]?.name ?? "Chinese",
          veg: true,
          available: true,
          spicy: "Medium",
        },
        rows: data.products.map((item) => ({
          id: item.id,
          values: { ...item },
          filter: item.category,
        })),
        filters: categories.map((item) => item.name),
        save: (id, v) => {
          const category = str(v["category"]);
          const price = numeric(v["price"]);
          const regularPrice = numeric(v["regularPrice"]);
          if (regularPrice < price) return "Regular price must be at least the selling price.";
          if (!categories.some((item) => item.name === category))
            return "Create a category before adding dishes.";
          const spicy = str(v["spicy"]) as FoodItem["spicy"];
          edit((current) => {
            const previous = current.products.find((item) => item.id === id);
            return {
              ...current,
              products: replace(current.products, {
                id,
                name: str(v["name"]),
                category,
                price,
                regularPrice,
                veg: Boolean(v["veg"]),
                available: Boolean(v["available"]),
                spicy,
                description: str(v["description"]),
                image: previous?.image ?? (category === "Biryani" ? biryaniImage : heroImage),
              }),
            };
          });
          return undefined;
        },
        remove: (id) =>
          edit((current) => ({
            ...current,
            products: current.products.filter((item) => item.id !== id),
            outlets: current.outlets.map((outlet) => ({
              ...outlet,
              menuProductIds: outlet.menuProductIds.filter((key) => key !== id),
              disabledProductIds: (outlet.disabledProductIds ?? []).filter((key) => key !== id),
            })),
          })),
      };
    case "coupons":
      return {
        fields: [
          field("code", "Code"),
          field("title", "Title"),
          field("description", "Description"),
          field("discount", "Discount", { type: "number", min: 0 }),
          field("kind", "Type", { choices: ["percent", "fixed", "delivery"] }),
          field("active", "Active", { type: "check" }),
        ],
        defaults: { active: true, kind: "percent" },
        rows: data.coupons.map((item) => ({
          id: item.code,
          values: { ...item },
          filter: item.active ? "Active" : "Inactive",
        })),
        filters: ["Active", "Inactive"],
        save: (id, v) => {
          const code = str(v["code"]).toUpperCase();
          const discount = numeric(v["discount"]);
          const kind = str(v["kind"]) as DemoData["coupons"][number]["kind"];
          if (data.coupons.some((item) => item.code !== id && item.code === code))
            return "That code already exists.";
          if (kind === "percent" && discount > 100) return "Percentage must be between 0 and 100.";
          const coupon = {
            code,
            discount,
            kind,
            title: str(v["title"]),
            description: str(v["description"]),
            active: Boolean(v["active"]),
          };
          edit((current) => ({
            ...current,
            coupons: [...current.coupons.filter((item) => item.code !== id), coupon],
          }));
          return undefined;
        },
        remove: (id) =>
          edit((current) => ({
            ...current,
            coupons: current.coupons.filter((item) => item.code !== id),
          })),
      };
    case "banners":
      return {
        fields: [
          field("title", "Title"),
          field("subtitle", "Subtitle"),
          field("active", "Active", { type: "check" }),
        ],
        rows: data.banners.map((item) => ({
          id: item.id,
          values: item,
          filter: item.active ? "Active" : "Inactive",
        })),
        defaults: { active: true },
        filters: ["Active", "Inactive"],
        save: (id, v) =>
          edit((current) => ({
            ...current,
            banners: replace(current.banners, {
              id,
              title: str(v["title"]),
              subtitle: str(v["subtitle"]),
              active: Boolean(v["active"]),
            }),
          })),
        remove: (id) =>
          edit((current) => ({
            ...current,
            banners: current.banners.filter((item) => item.id !== id),
          })),
      };
    case "roles":
      return {
        fields: [
          field("name", "Role"),
          field("permissions", "Demo permissions", { type: "textarea" }),
        ],
        rows: (data.roles ?? roleSamples).map((item) => ({ id: item.id, values: item })),
        save: (id, v) =>
          edit((current) => ({
            ...current,
            roles: replace(current.roles ?? roleSamples, {
              id,
              name: str(v["name"]),
              permissions: str(v["permissions"]),
            }),
          })),
        remove: (id) => {
          if (roleSamples.some((item) => item.id === id))
            return "The three sign-in roles are built into the demo.";
          edit((current) => ({
            ...current,
            roles: (current.roles ?? roleSamples).filter((item) => item.id !== id),
          }));
          return undefined;
        },
      };
    default:
      return undefined;
  }
}

function Management({ section }: { section: string }) {
  const demo = useDemo();
  const config = editorFor(section, demo.data, demo.editData);
  const [editor, setEditor] = useState<Editable | null>(null);
  const [removing, setRemoving] = useState<Editable | null>(null);
  if (section === "customer-enquiries" || section === "franchise-enquiries") {
    const kind = section === "customer-enquiries" ? "Customer" : "Franchise";
    return (
      <Records
        columns={["Name", "Contact", "Message", "Received", "Status"]}
        filters={["Open", "Resolved"]}
        rows={demo.data.enquiries
          .filter((entry) => entry.kind === kind)
          .map((entry) => {
            const resolved = demo.data.resolvedEnquiries?.includes(entry.id);
            const status = resolved ? "Resolved" : "Open";
            return {
              id: entry.id,
              filter: status,
              cells: [entry.name, entry.contact, entry.message, dateLabel(entry.createdAt), status],
              action: (
                <button
                  className="chip"
                  onClick={() =>
                    demo.editData((current) => ({
                      ...current,
                      resolvedEnquiries: resolved
                        ? (current.resolvedEnquiries ?? []).filter((item) => item !== entry.id)
                        : [...(current.resolvedEnquiries ?? []), entry.id],
                    }))
                  }
                >
                  {resolved ? "Reopen" : "Resolve"}
                </button>
              ),
            };
          })}
      />
    );
  }
  if (!config) return <Empty>No records available.</Empty>;
  const shownFields = config.fields.filter(
    (item) => !["description", "subtitle"].includes(item.key),
  );
  return (
    <>
      {section === "roles" && (
        <p className="panel management-note">
          Role descriptions are editable for the demo. Sign-in and outlet access follow the three
          built-in roles.
        </p>
      )}
      <Records
        columns={shownFields.map((item) => item.label)}
        {...(config.filters ? { filters: config.filters } : {})}
        {...(section !== "pincodes"
          ? { add: () => setEditor({ id: "", values: config.defaults ?? {} }) }
          : {})}
        rows={config.rows.map((row) => ({
          id: row.id,
          ...(row.filter ? { filter: row.filter } : {}),
          cells: shownFields.map((item) =>
            typeof row.values[item.key] === "boolean"
              ? row.values[item.key]
                ? "Yes"
                : "No"
              : str(row.values[item.key]),
          ),
          action: (
            <div className="chips">
              <button className="chip" onClick={() => setEditor(row)}>
                Edit
              </button>
              {config.remove && section !== "pincodes" && (
                <button className="chip danger" onClick={() => setRemoving(row)}>
                  Delete
                </button>
              )}
            </div>
          ),
        }))}
      />
      <Dialog
        open={!!editor}
        onOpenChange={(open) => {
          if (!open) setEditor(null);
        }}
      >
        <DialogContent className="shop-dialog">
          <DialogTitle>{editor?.id ? "Edit record" : "Add record"}</DialogTitle>
          <DialogDescription>Changes are saved to this browser’s demo data.</DialogDescription>
          {editor && (
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const values = Object.fromEntries(
                  config.fields.map((item) => [
                    item.key,
                    item.type === "check" ? form.has(item.key) : String(form.get(item.key) ?? ""),
                  ]),
                );
                if (config.fields.some((item) => item.type !== "check" && !str(values[item.key]))) {
                  toast.error("Complete each field.");
                  return;
                }
                const error = config.save(editor.id || freshId(), values);
                if (error) toast.error(error);
                else {
                  toast.success("Record saved");
                  setEditor(null);
                }
              }}
            >
              {config.fields.map((item) => (
                <EditorField key={item.key} item={item} value={editor.values[item.key]} />
              ))}
              <button className="button primary">Save record</button>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
      >
        <DialogContent className="shop-dialog">
          <DialogTitle>Delete this record?</DialogTitle>
          <DialogDescription>Deletion applies to the demo data in this browser.</DialogDescription>
          <button
            className="button primary"
            onClick={() => {
              if (!removing) return;
              const error = config.remove?.(removing.id);
              if (error) toast.error(error);
              else {
                toast.success("Record deleted");
                setRemoving(null);
              }
            }}
          >
            Delete record
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function EditorField({
  item,
  value,
}: {
  item: Field;
  value: string | number | boolean | undefined;
}) {
  if (item.type === "check")
    return (
      <label className="check-label">
        <input type="checkbox" name={item.key} defaultChecked={Boolean(value)} />
        {item.label}
      </label>
    );
  return (
    <label>
      {item.label}
      {item.choices ? (
        <select name={item.key} defaultValue={str(value) || item.choices[0]} required>
          {item.choices.map((choice) => (
            <option key={choice}>{choice}</option>
          ))}
        </select>
      ) : item.type === "textarea" ? (
        <textarea name={item.key} defaultValue={str(value)} required />
      ) : (
        <input
          name={item.key}
          type={item.type ?? "text"}
          min={item.min}
          max={item.max}
          defaultValue={str(value)}
          required
        />
      )}
    </label>
  );
}

function Assignments() {
  const demo = useDemo();
  const [selected, setSelected] = useState(demo.data.outlets[0]?.id ?? "");
  const outlet = demo.data.outlets.find((item) => item.id === selected);
  return (
    <>
      <label className="assignment-picker">
        Franchise outlet
        <select value={selected} onChange={(event) => setSelected(event.target.value)}>
          {demo.data.outlets.map((item) => (
            <option value={item.id} key={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      {outlet ? (
        <Records
          columns={["Dish", "Category", "Assignment"]}
          filters={["Assigned", "Unassigned"]}
          rows={demo.data.products.map((item) => {
            const assigned = outlet.menuProductIds.includes(item.id);
            const status = assigned ? "Assigned" : "Unassigned";
            return {
              id: item.id,
              cells: [item.name, item.category, status],
              filter: status,
              action: (
                <button
                  className="chip"
                  onClick={() => demo.toggleOutletProduct(outlet.id, item.id)}
                >
                  {assigned ? "Unassign" : "Assign"}
                </button>
              ),
            };
          })}
        />
      ) : (
        <Empty>Choose an outlet to assign menu items.</Empty>
      )}
    </>
  );
}

function OutletMenu({ outlet }: { outlet: Outlet }) {
  const demo = useDemo();
  return (
    <Records
      columns={["Dish", "Category", "Price", "Status"]}
      filters={["Available", "Unavailable"]}
      rows={demo.data.products
        .filter((item) => outlet.menuProductIds.includes(item.id))
        .map((item) => {
          const disabled = outlet.disabledProductIds?.includes(item.id);
          const status = item.available && !disabled ? "Available" : "Unavailable";
          return {
            id: item.id,
            cells: [item.name, item.category, rs(item.price), status],
            filter: status,
            action: (
              <button
                className="chip"
                disabled={!item.available}
                onClick={() =>
                  demo.editData((current) => ({
                    ...current,
                    outlets: current.outlets.map((entry) =>
                      entry.id === outlet.id
                        ? {
                            ...entry,
                            disabledProductIds: disabled
                              ? (entry.disabledProductIds ?? []).filter((id) => id !== item.id)
                              : [...(entry.disabledProductIds ?? []), item.id],
                          }
                        : entry,
                    ),
                  }))
                }
              >
                {!item.available
                  ? "Disabled by admin"
                  : disabled
                    ? "Make available"
                    : "Mark unavailable"}
              </button>
            ),
          };
        })}
    />
  );
}

function OutletProfile({ outlet, hours = false }: { outlet: Outlet; hours?: boolean }) {
  const demo = useDemo();
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    demo.editData((current) => ({
      ...current,
      outlets: current.outlets.map((item) =>
        item.id !== outlet.id
          ? item
          : hours
            ? { ...item, openingHours: str(form.get("hours")) }
            : { ...item, area: str(form.get("area")), eta: str(form.get("eta")) },
      ),
    }));
    toast.success("Outlet settings saved");
  }
  return (
    <form className="panel form-stack" onSubmit={save}>
      <h2>{outlet.name}</h2>
      {hours ? (
        <label>
          Operating hours
          <input name="hours" defaultValue={outlet.openingHours} required />
        </label>
      ) : (
        <>
          <label>
            Area
            <input name="area" defaultValue={outlet.area} required />
          </label>
          <label>
            Delivery estimate
            <input name="eta" defaultValue={outlet.eta} required />
          </label>
          <p>Serviceable pincodes · {outlet.pincodes.join(", ")}</p>
        </>
      )}
      <button className="button primary">Save changes</button>
    </form>
  );
}

function SettingsForm() {
  const demo = useDemo();
  const values = demo.data.settings ?? {
    supportEmail: "support@samschinesehut.demo",
    deliveryFee: 35,
    notice: "",
  };
  return (
    <form
      className="panel form-stack"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        demo.editData((current) => ({
          ...current,
          settings: {
            supportEmail: str(form.get("email")),
            deliveryFee: numeric(form.get("fee")),
            notice: str(form.get("notice")),
          },
        }));
        toast.success("Website settings saved");
      }}
    >
      <label>
        Support email
        <input name="email" type="email" defaultValue={values.supportEmail} required />
      </label>
      <label>
        Delivery fee (₹)
        <input
          name="fee"
          type="number"
          min={0}
          max={1000}
          defaultValue={values.deliveryFee}
          required
        />
      </label>
      <label>
        Storefront notice
        <input name="notice" maxLength={120} defaultValue={values.notice} />
      </label>
      <button className="button primary">Save website settings</button>
    </form>
  );
}
