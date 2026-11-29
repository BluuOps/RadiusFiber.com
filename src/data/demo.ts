// DEMONSTRATION DATA for marketing product visuals only.
// These are not RadiusFiber production statistics and must never be presented as such.

export const demoOrg = { name: "Demo Fiber Networks", slug: "demo-fiber" };

export const demoKpis = [
  { title: "Active Customers", value: 128, icon: "users", description: "Customers with active subscriptions", delta: "+6%", trend: "good" },
  { title: "Offline Customers", value: 24, icon: "server-crash", description: "Currently unreachable endpoints", delta: "+2%", trend: "bad" },
  { title: "Total OLTs", value: 2, icon: "cable", description: "Optical line terminals in tenant network", delta: null, trend: null },
  { title: "Active Sessions", value: 96, icon: "activity", description: "Live authenticated PPPoE sessions", delta: "+8%", trend: "good" },
] as const;

export const demoActiveCustomers = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  values: [112, 117, 121, 119, 124, 123, 128],
  min: 100,
  max: 135,
};

export const demoSessions = [
  { label: "Active", value: 78, color: "var(--rf-teal)" },
  { label: "Idle", value: 12, color: "var(--rf-cyan)" },
  { label: "Terminated", value: 6, color: "#b6c0cd" },
];

export const workspaceNav = [
  { label: "Dashboard", icon: "gauge" },
  { label: "Map", icon: "map-pinned" },
  { label: "Customers", icon: "users" },
  { label: "Infrastructure", icon: "cable" },
  { label: "Faults", icon: "triangle-alert" },
  { label: "Field Team", icon: "wrench" },
  { label: "RADIUS", icon: "signal" },
  { label: "Payments", icon: "banknote" },
  { label: "Settings", icon: "settings" },
];
