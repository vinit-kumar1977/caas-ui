import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Download,
  PackageCheck,
  ShoppingCart,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useCommon } from "@/context/CommonContext";
import { Button } from "@/components/ui/button";
import { DASHBOARD, HOME } from "@/routes/webRoutes";

type Period = "7d" | "30d" | "90d";
type ChartMetric = "revenue" | "orders";
type ActivityStatus = "Completed" | "Pending";

interface DashboardPoint {
  label: string;
  revenue: number;
  orders: number;
}

interface Activity {
  id: string;
  customer: string;
  initials: string;
  product: string;
  amount: string;
  status: ActivityStatus;
  time: string;
}

const chartData: Record<Period, DashboardPoint[]> = {
  "7d": [
    { label: "Mon", revenue: 8600, orders: 34 },
    { label: "Tue", revenue: 11200, orders: 42 },
    { label: "Wed", revenue: 9800, orders: 39 },
    { label: "Thu", revenue: 14600, orders: 51 },
    { label: "Fri", revenue: 13200, orders: 48 },
    { label: "Sat", revenue: 17400, orders: 62 },
    { label: "Sun", revenue: 18800, orders: 68 },
  ],
  "30d": [
    { label: "1", revenue: 16200, orders: 58 },
    { label: "4", revenue: 19400, orders: 68 },
    { label: "7", revenue: 18100, orders: 64 },
    { label: "10", revenue: 23700, orders: 82 },
    { label: "13", revenue: 21400, orders: 76 },
    { label: "16", revenue: 26800, orders: 91 },
    { label: "19", revenue: 24900, orders: 87 },
    { label: "22", revenue: 29100, orders: 103 },
    { label: "25", revenue: 27600, orders: 96 },
    { label: "28", revenue: 33400, orders: 116 },
  ],
  "90d": [
    { label: "Jan", revenue: 69400, orders: 238 },
    { label: "Jan 15", revenue: 74200, orders: 259 },
    { label: "Feb", revenue: 71800, orders: 247 },
    { label: "Feb 15", revenue: 82100, orders: 281 },
    { label: "Mar", revenue: 79400, orders: 274 },
    { label: "Mar 15", revenue: 88600, orders: 303 },
    { label: "Apr", revenue: 84300, orders: 291 },
    { label: "Apr 15", revenue: 92800, orders: 318 },
    { label: "May", revenue: 90100, orders: 309 },
    { label: "May 15", revenue: 104800, orders: 355 },
    { label: "Jun", revenue: 99800, orders: 341 },
    { label: "Jun 15", revenue: 112400, orders: 381 },
  ],
};

const periodSummaries: Record<
  Period,
  { revenue: string; orders: string; customers: string; conversion: string }
> = {
  "7d": {
    revenue: "$92.6K",
    orders: "344",
    customers: "1,284",
    conversion: "12.8%",
  },
  "30d": {
    revenue: "$248.9K",
    orders: "1,284",
    customers: "4,872",
    conversion: "14.6%",
  },
  "90d": {
    revenue: "$1.08M",
    orders: "3,696",
    customers: "12,540",
    conversion: "16.2%",
  },
};

const activities: Activity[] = [
  {
    id: "#ORD-7421",
    customer: "Aisha Patel",
    initials: "AP",
    product: "Enterprise Plan",
    amount: "$2,450",
    status: "Completed",
    time: "8 min ago",
  },
  {
    id: "#ORD-7420",
    customer: "Marcus Chen",
    initials: "MC",
    product: "Analytics Add-on",
    amount: "$890",
    status: "Pending",
    time: "24 min ago",
  },
  {
    id: "#ORD-7419",
    customer: "Sofia Reyes",
    initials: "SR",
    product: "Team Subscription",
    amount: "$1,280",
    status: "Completed",
    time: "42 min ago",
  },
  {
    id: "#ORD-7418",
    customer: "Noah Williams",
    initials: "NW",
    product: "Support Package",
    amount: "$640",
    status: "Completed",
    time: "1 hr ago",
  },
];

interface MetricCardProps {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: LucideIcon;
  accent: string;
}

const MetricCard = ({
  label,
  value,
  change,
  trend,
  icon: Icon,
  accent,
}: MetricCardProps) => {
  const TrendIcon = trend === "up" ? ArrowUpRight : ArrowDownRight;

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-sm font-semibold tracking-tight">{value}</p>
        </div>
        <div className={`rounded-lg p-2.5 ${accent}`}>
          <Icon className="size-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs">
        <span
          className={`inline-flex items-center font-medium ${
            trend === "up" ? "text-emerald-600" : "text-destructive"
          }`}
        >
          <TrendIcon className="mr-0.5 size-3.5" />
          {change}
        </span>
        <span className="text-muted-foreground">from previous period</span>
      </div>
    </article>
  );
};

const Dashboard = () => {
  const { setBreadcrumbs } = useCommon();
  const [period, setPeriod] = useState<Period>("30d");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("revenue");
  const [activePoint, setActivePoint] = useState<number | null>(null);
  const [activityFilter, setActivityFilter] = useState<
    "All" | ActivityStatus
  >("All");

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Dashboard" },
      { href: DASHBOARD, label: "Overview" },
    ]);
  }, [setBreadcrumbs]);

  const data = chartData[period];
  const summary = periodSummaries[period];
  const filteredActivities = useMemo(
    () =>
      activityFilter === "All"
        ? activities
        : activities.filter((activity) => activity.status === activityFilter),
    [activityFilter],
  );

  const chart = useMemo(() => {
    const width = 760;
    const height = 240;
    const values = data.map((point) => point[chartMetric]);
    const max = Math.max(...values) * 1.12;
    const min = Math.min(...values) * 0.82;
    const range = max - min || 1;
    const points = values.map((value, index) => ({
      x: (index / (values.length - 1)) * width,
      y: height - ((value - min) / range) * height,
      value,
    }));

    return {
      points,
      line: points.map(({ x, y }) => `${x},${y}`).join(" "),
      area: `M ${points[0]?.x ?? 0} ${height} L ${points
        .map(({ x, y }) => `${x} ${y}`)
        .join(" L ")} L ${points.at(-1)?.x ?? width} ${height} Z`,
    };
  }, [chartMetric, data]);

  const activeData = activePoint === null ? null : data[activePoint];

  return (
    <div className="min-h-full bg-background px-3 py-3 font-sans text-sm sm:px-4">
      <div className="mx-auto max-w-[1500px]">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Workspace overview</p>
            <h1 className="mt-1 text-sm font-semibold tracking-tight">
              Good morning
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Here is what is happening with your business today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-lg border border-border bg-card p-1"
              aria-label="Dashboard period"
            >
              {(["7d", "30d", "90d"] as Period[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setPeriod(option);
                    setActivePoint(null);
                  }}
                  aria-pressed={period === option}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    period === option
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {option === "7d"
                    ? "7 days"
                    : option === "30d"
                      ? "30 days"
                      : "90 days"}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <Download />
              Export
            </Button>
          </div>
        </header>

        <section className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total revenue"
            value={summary.revenue}
            change="18.2%"
            trend="up"
            icon={TrendingUp}
            accent="bg-primary/10 text-primary"
          />
          <MetricCard
            label="Total orders"
            value={summary.orders}
            change="12.5%"
            trend="up"
            icon={ShoppingCart}
            accent="bg-blue-500/10 text-blue-600"
          />
          <MetricCard
            label="Active customers"
            value={summary.customers}
            change="8.4%"
            trend="up"
            icon={Users}
            accent="bg-emerald-500/10 text-emerald-600"
          />
          <MetricCard
            label="Conversion rate"
            value={summary.conversion}
            change="1.2%"
            trend="down"
            icon={Zap}
            accent="bg-amber-500/10 text-amber-600"
          />
        </section>

        <section className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.8fr)]">
          <article className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold">Performance overview</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Hover over the chart to inspect a data point.
                </p>
              </div>
              <div className="flex rounded-lg bg-muted p-1">
                {(["revenue", "orders"] as ChartMetric[]).map((metric) => (
                  <button
                    key={metric}
                    type="button"
                    onClick={() => {
                      setChartMetric(metric);
                      setActivePoint(null);
                    }}
                    aria-pressed={chartMetric === metric}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${
                      chartMetric === metric
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    {metric}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-3 h-[280px] w-full">
              <svg
                viewBox="0 0 760 240"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
                aria-label={`${chartMetric} chart for the selected period`}
              >
                <defs>
                  <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0, 60, 120, 180, 240].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="760"
                    y1={y}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="4 6"
                  />
                ))}
                <path d={chart.area} fill="url(#chart-fill)" />
                <polyline
                  points={chart.line}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {chart.points.map((point, index) => (
                  <g key={data[index]?.label ?? index}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="14"
                      fill="transparent"
                      onMouseEnter={() => setActivePoint(index)}
                      onMouseLeave={() => setActivePoint(null)}
                    />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={activePoint === index ? 5 : 3}
                      fill="var(--card)"
                      stroke="var(--primary)"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                      pointerEvents="none"
                    />
                  </g>
                ))}
              </svg>
              {activeData && activePoint !== null && (
                <div className="absolute right-2 top-2 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
                  <p className="text-muted-foreground">{activeData.label}</p>
                  <p className="mt-1 font-semibold">
                    {chartMetric === "revenue"
                      ? `$${activeData.revenue.toLocaleString()}`
                      : activeData.orders.toLocaleString()}
                  </p>
                </div>
              )}
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                {data.map((point) => (
                  <span key={point.label}>{point.label}</span>
                ))}
              </div>
            </div>
          </article>

          <aside className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Quick status</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Operations at a glance
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="size-2 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {[
                {
                  label: "Completed orders",
                  value: "92%",
                  icon: PackageCheck,
                  color: "text-emerald-600 bg-emerald-500/10",
                },
                {
                  label: "Pending review",
                  value: "18",
                  icon: Clock3,
                  color: "text-amber-600 bg-amber-500/10",
                },
                {
                  label: "Fulfilled today",
                  value: "126",
                  icon: CheckCircle2,
                  color: "text-blue-600 bg-blue-500/10",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className={`rounded-md p-2 ${item.color}`}>
                      <item.icon className="size-4" />
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="mt-3 rounded-xl border border-border bg-card shadow-sm">
          <div className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">Recent activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Latest customer orders and fulfillment updates.
              </p>
            </div>
            <div className="flex gap-1 rounded-lg bg-muted p-1">
              {(["All", "Completed", "Pending"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActivityFilter(filter)}
                  aria-pressed={activityFilter === filter}
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    activityFilter === filter
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="border-t border-border transition-colors hover:bg-muted/50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {activity.initials}
                        </span>
                        <div>
                          <p className="font-medium">{activity.customer}</p>
                          <p className="text-xs text-muted-foreground">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {activity.id}
                    </td>
                    <td className="px-4 py-3">{activity.product}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                          activity.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {activity.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
