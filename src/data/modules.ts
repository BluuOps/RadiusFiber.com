// Product modules shown on radiusfiber.com.
// Capabilities are limited to what the RadiusFiber workspace implements today
// (see isp-platform/frontend: pages/, components/). Do not add roadmap items here.

export type ModuleGroup = "Subscribers" | "Network" | "Operations";

export interface Module {
  slug: string;
  name: string;
  short: string;
  icon: string; // lucide icon file name
  group: ModuleGroup;
  summary: string;
  intro: string;
  capabilities: { title: string; body: string }[];
  workspace: string; // matching area in the RadiusFiber workspace sidebar
  related: string[];
}

export const modules: Module[] = [
  {
    slug: "crm-customers",
    name: "CRM & Customers",
    short: "CRM & Customers",
    icon: "users",
    group: "Subscribers",
    summary: "One subscriber record connecting contact details, service accounts and payment history.",
    intro:
      "Every subscriber lives in one place. Customer profiles link directly to their PPPoE accounts, service plan, fibre drop and payments, so support and billing teams work from the same record.",
    capabilities: [
      { title: "Customer directory", body: "Searchable customer table with contact details, service status and quick actions." },
      { title: "Customer profiles", body: "A single profile view linking PPPoE accounts, plan, expiry and payment history." },
      { title: "Bulk import and export", body: "Bring existing subscriber lists in by CSV, with validation before anything is written." },
      { title: "Linked to the network", body: "Assign customers to a client drop on the fibre map and trace the core that serves them." },
    ],
    workspace: "Customers",
    related: ["radius-aaa", "billing-payments", "infrastructure"],
  },
  {
    slug: "radius-aaa",
    name: "RADIUS & AAA",
    short: "RADIUS & AAA",
    icon: "signal",
    group: "Subscribers",
    summary: "PPPoE accounts, service plans and live session control from the same workspace as your CRM.",
    intro:
      "Provision PPPoE subscribers, assign service plans by zone and see who is online right now. Recharges, disconnects and reconnects happen in the workspace, without a trip to a separate RADIUS console.",
    capabilities: [
      { title: "PPPoE account provisioning", body: "Create PPPoE users linked to a CRM customer, service plan and zone." },
      { title: "Recharge and expiry", body: "Recharge accounts by month, with current and new expiration shown before you confirm." },
      { title: "Live session view", body: "Active sessions with search by user, IP address or NAS, plus per-session details." },
      { title: "Session control", body: "Disconnect and reconnect PPPoE accounts, with traffic charts for each subscriber." },
    ],
    workspace: "RADIUS",
    related: ["crm-customers", "billing-payments", "network-operations"],
  },
  {
    slug: "network-operations",
    name: "Network Operations",
    short: "Network Ops",
    icon: "activity",
    group: "Network",
    summary: "A NOC dashboard and live map of your network, from active sessions to offline customers.",
    intro:
      "The NOC dashboard puts the signals operators check first on one screen: active and offline customers, OLT count, live RADIUS sessions and alerts. The map shows the outside plant those numbers depend on.",
    capabilities: [
      { title: "NOC dashboard", body: "Active customers, offline customers, total OLTs and active sessions, updated in real time." },
      { title: "Operational alerts", body: "Live alerts streamed into the dashboard alongside the engineer activity timeline." },
      { title: "Network map", body: "Nodes, MSTs, closures, fibre routes and client drops on an interactive map." },
      { title: "Tenant-scoped view", body: "Every figure is scoped to the active organization, so multi-tenant operators never mix networks." },
    ],
    workspace: "Dashboard · Map",
    related: ["infrastructure", "fault-management", "olt-management"],
  },
  {
    slug: "billing-payments",
    name: "Billing & Payments",
    short: "Billing",
    icon: "wallet",
    group: "Subscribers",
    summary: "Service plans, account recharges and a full payment ledger tied to each subscriber.",
    intro:
      "Record customer payments against the right account and keep a searchable transaction history. Recharges extend service directly on the linked PPPoE account.",
    capabilities: [
      { title: "Payment recording", body: "Record payments with amount, currency, method and external reference, optionally tied to a PPPoE account." },
      { title: "Transaction history", body: "Searchable ledger with transaction IDs, payment status and paid-on dates." },
      { title: "Plan-based recharges", body: "Recharge by service plan and number of months, with the amount recorded against the account." },
      { title: "Organization scoped", body: "Payments are isolated per organization, with access controlled by staff role." },
    ],
    workspace: "Payments",
    related: ["crm-customers", "radius-aaa"],
  },
  {
    slug: "olt-management",
    name: "OLT Management",
    short: "OLT",
    icon: "server",
    group: "Network",
    summary: "OLTs as the head of your PON topology, connected all the way to the customer drop.",
    intro:
      "OLTs sit at the top of the fibre topology in RadiusFiber. From each OLT, backbone fibre runs to MSTs, splitters and client drops, so every PON port can be traced to the customers it serves.",
    capabilities: [
      { title: "OLT inventory", body: "Keep the OLTs in each organization's network in one inventory." },
      { title: "Topology from the OLT", body: "Model backbone fibre from OLT to MST, then through splitters to client drops." },
      { title: "Capacity at a glance", body: "Total OLTs are shown on the NOC dashboard next to live customer and session counts." },
      { title: "Plan limits", body: "OLT, NAS, staff and customer limits can be applied per organization plan." },
    ],
    workspace: "Infrastructure",
    related: ["infrastructure", "network-operations"],
  },
  {
    slug: "infrastructure",
    name: "Infrastructure",
    short: "Infrastructure",
    icon: "cable",
    group: "Network",
    summary: "Fibre cables, cores, splices and splitters, documented down to the individual core.",
    intro:
      "Document the outside plant the way field teams build it. Cables carry colour-coded cores, closures hold splices, MSTs hold splitters, and every client drop is assigned a specific core you can trace end to end.",
    capabilities: [
      { title: "Fibre and core records", body: "Cables with colour-coded cores, core breakdowns and free/used status." },
      { title: "Splices and closures", body: "Record splices between incoming and outgoing cores at each closure." },
      { title: "Splitter port allocation", body: "Configure splitters in each MST and allocate ports visually." },
      { title: "Core trace", body: "Trace any core from the customer back through splices and splitters, and re-route used cores." },
    ],
    workspace: "Infrastructure · Map",
    related: ["olt-management", "fault-management", "field-operations"],
  },
  {
    slug: "fault-management",
    name: "Fault Management",
    short: "Faults",
    icon: "triangle-alert",
    group: "Operations",
    summary: "Report outages against the exact cable or node, with the impact shown on the map.",
    intro:
      "Faults are recorded against the network they affect, not in a separate ticket queue. Pick the affected cable or node, set severity, and see the fault segment on the map with its impact.",
    capabilities: [
      { title: "Network-linked faults", body: "Report faults against an affected cable or node, with title, description and notes." },
      { title: "Severity levels", body: "Classify faults as critical, major or minor so the NOC can prioritise." },
      { title: "Visual impact mapping", body: "Fault segments are highlighted on the map alongside healthy fibre." },
      { title: "Shared with the field", body: "Faults feed the same workspace the field team uses for repairs." },
    ],
    workspace: "Faults",
    related: ["infrastructure", "field-operations", "network-operations"],
  },
  {
    slug: "field-operations",
    name: "Field Operations",
    short: "Field Ops",
    icon: "wrench",
    group: "Operations",
    summary: "Installations, splicing and repairs on one timeline, with GPS markers.",
    intro:
      "Give the NOC a clear view of field work. Installations, splicing jobs and repairs are logged to an engineer activity timeline with GPS markers, next to the network records they changed.",
    capabilities: [
      { title: "Engineer activity timeline", body: "Installations, splicing work and repairs in chronological order." },
      { title: "GPS markers", body: "Field activity is placed on the map where the work happened." },
      { title: "Live on the NOC dashboard", body: "Recent engineer activity appears on the dashboard as it is logged." },
      { title: "Built for mobile", body: "The responsive workspace works on the phones and tablets field teams carry." },
    ],
    workspace: "Field Team",
    related: ["fault-management", "infrastructure"],
  },
];

export const moduleBySlug = (slug: string) => modules.find((m) => m.slug === slug);
