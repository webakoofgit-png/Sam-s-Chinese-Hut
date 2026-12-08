import { useEffect, type ReactNode } from "react";
import { ArrowUpRight, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemo } from "../lib/demo-store";

export const rs = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
export const credentials = {
  admin: "admin@samschinesehut.demo",
  customer: "customer@samschinesehut.demo",
  password: "Demo@123",
};
export const outletEmail = (id: string) => `${id}@samschinesehut.demo`;
export const dateLabel = (date: string) =>
  new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Sam’s Chinese Hut home">
      <img
        className="brand-logo"
        src="/brand-logo.png"
        alt=""
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />
      <span>
        <b>Sam’s Chinese Hut</b>
        <small>FOOD JUNCTION FOR ALL</small>
      </span>
    </Link>
  );
}

export function Page({
  title,
  subtitle,
  children,
  privatePage = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  privatePage?: boolean;
}) {
  useEffect(() => {
    document.title = `${title} | Sam’s Chinese Hut`;
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute("content", subtitle ?? `${title} at Sam’s Chinese Hut, Pune.`);
    const meta = document.createElement("meta");
    if (privatePage) {
      meta.name = "robots";
      meta.content = "noindex, nofollow";
      document.head.append(meta);
    }
    return () => meta.remove();
  }, [privatePage, subtitle, title]);
  return <>{children}</>;
}

export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="panel empty">
      <Flame size={28} />
      <p>{children}</p>
    </div>
  );
}

export function ButtonLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="button primary" to={to}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}

export function useOutletName() {
  const { data } = useDemo();
  return (id: string) => data.outlets.find((outlet) => outlet.id === id)?.name ?? id;
}

export function downloadFile(filename: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCsv(filename: string, rows: string[][]) {
  downloadFile(
    filename,
    rows
      .map((row) =>
        row
          .map((value) => {
            const safe = /^[=+@\-\t\r]/.test(value) ? "'" + value : value;
            return '"' + safe.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
