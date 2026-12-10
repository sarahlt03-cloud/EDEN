const { ipcRenderer } = typeof require === "function" ? require("electron") : {};

const CLUBS = ["710", "Downtown", "Riverside"];
const NAV = [
  ["EDEN.html", "Overview", "⌂"],
  ["operations.html", "Operations", "▦"],
  ["members.html", "Members", "♧"],
  ["inventory.html", "Inventory", "▣"],
  ["sales.html", "Sales", "▱"],
  ["purchases.html", "Purchases", "▤"],
  ["expenses.html", "Expenses", "☰"],
  ["insights.html", "Insights", "▮"],
  ["settings.html", "Settings", "⚙"]
];
const STAFF = ["Jordan P.", "K. Ellis", "L. Park", "M. Chen"];
const CATEGORIES = ["Flower", "Vape", "Concentrate", "Edible", "Pre-Roll", "Tincture", "Topical", "Capsule", "Beverage", "Accessory", "Merch"];
const SUPPLIERS = ["EDEN Supply Co.", "West Coast Packaging", "Pure Extracts", "Green Grove Labs", "Coastline Goods"];
const EXPENSE_CATEGORIES = ["Office Supplies", "Utilities", "Cleaning", "Transportation", "IT Services", "Rent", "Maintenance", "Security", "Landscaping"];

const PRODUCT_SEED = [
  ["Flower – Premium (3.5 g)", "FL-0001", "Flower", 196, 28, "Sales Floor", 10, 56],
  ["Flower – Select (7 g)", "FL-0002", "Flower", 74, 52, "Sales Floor", 10, 98],
  ["Vape – Live Resin (1 g)", "VP-0007", "Vape", 128, 36, "Sales Floor", 10, 48],
  ["Concentrate – Rosin (1 g)", "CN-0011", "Concentrate", 42, 48, "Backroom", 8, 60],
  ["Edible – Gummies (10 ct)", "ED-0020", "Edible", 210, 18, "Sales Floor", 12, 24],
  ["Pre-Roll – Single (1 ct)", "PR-0033", "Pre-Roll", 318, 6, "Sales Floor", 15, 15],
  ["Pre-Roll – 5 Pack", "PR-0034", "Pre-Roll", 56, 24, "Sales Floor", 10, 45],
  ["Tincture – 30 mL", "TN-0040", "Tincture", 37, 30, "Backroom", 10, 40],
  ["Topical – Relief Balm (2 oz)", "TP-0045", "Topical", 22, 26, "Backroom", 25, 34],
  ["Capsules – 10 ct", "CP-0051", "Capsule", 19, 20, "Sales Floor", 20, 28],
  ["Beverage – Sparkling (12 oz)", "BV-0056", "Beverage", 140, 8, "Sales Floor", 15, 12],
  ["Accessory – Battery", "AC-0062", "Accessory", 48, 18, "Sales Floor", 10, 25],
  ["Merch – Hat", "MR-0070", "Merch", 12, 14, "Backroom", 15, 22]
];

const MEMBER_NAMES = ["Alex Martinez", "Jordan Parker", "Taylor Reed", "Casey Morgan", "Drew Collins", "Riley Hayes", "Morgan Lee", "Cameron Brooks", "Avery Scott", "Quinn Adams", "Parker Ellis", "Reese Carter", "Blake Turner", "Hayden Price", "Logan Bennett"];

function seededRandom(seed) {
  let value = seed;
  return () => (value = (value * 9301 + 49297) % 233280) / 233280;
}

function seedClub(index) {
  const random = seededRandom(17 + index * 31);
  const members = MEMBER_NAMES.map((name, i) => ({
    id: `M-${10611 - i * 377 - index * 19}`,
    name,
    plan: i % 3 === 0 ? "Premium" : "Standard",
    last: `Jan ${31 - Math.floor(i / 3)}, 2026 ${1 + (i % 11)}:${10 + i * 3} PM`,
    balance: i % 3 === 0 ? 55 + i : 0,
    status: i === 12 ? "Inactive" : "Active",
    notes: i === 0 ? "Prefers solventless products.\nTypically visits in the evenings." : ""
  }));
  const products = PRODUCT_SEED.map((p, i) => ({
    name: p[0], sku: p[1], cat: p[2],
    stock: Math.max(3, Math.round(p[3] * (1 - index * 0.12) + i)),
    cost: p[4], loc: p[5], threshold: p[6], price: p[7]
  }));
  const sales = [];
  const purchases = [];
  const expenses = [];
  for (let i = 0; i < 18; i++) {
    const product = products[(i * 3 + index) % products.length];
    const quantity = 1 + Math.floor(random() * 4);
    sales.push({
      date: `Jan ${26 - Math.floor(i / 4)}, 2026 ${10 + i % 8}:${String(10 + i * 4).padStart(2, "0")} AM`,
      member: members[i % members.length].name,
      product: product.name,
      sku: product.sku,
      qty: quantity,
      club: CLUBS[index],
      staff: STAFF[i % STAFF.length],
      total: quantity * product.price
    });
  }
  for (let i = 0; i < 16; i++) {
    const supplier = SUPPLIERS[(i + index) % SUPPLIERS.length];
    purchases.push({
      date: `Jan ${String(Math.max(3, 26 - i * 2)).padStart(2, "0")}, 2026`,
      supplier,
      club: CLUBS[index],
      items: 2 + i % 6,
      cat: CATEGORIES[(i * 2 + index) % CATEGORIES.length],
      total: Math.round((700 + random() * 2200) * 100) / 100
    });
  }
  for (let i = 0; i < 16; i++) {
    expenses.push({
      date: `Jan ${String(Math.max(3, 26 - i * 2)).padStart(2, "0")}, 2026`,
      supplier: ["Office Depot", "City Utilities", "CleanCo Services", "Fleet Fuel Co.", "TechPro Solutions", "Property Management", "BuildRight Supply", "VeriSafe Security"][i % 8],
      club: CLUBS[index],
      cat: EXPENSE_CATEGORIES[i % EXPENSE_CATEGORIES.length],
      cost: Math.round((90 + random() * 1200) * 100) / 100,
      status: i % 3 === 0 ? "Approved" : "Paid"
    });
  }
  const activity = [
    ["Jan 31, 2026 9:48 PM", "Member check-in", "Member visit", members[1].id],
    ["Jan 31, 2026 9:41 PM", "Product sale", "Flower – Premium (3.5 g)", members[1].id],
    ["Jan 31, 2026 6:02 PM", "Staff clock-in", "Shift start", "Jordan P."],
    ["Jan 31, 2026 5:42 PM", "Product sale", "Edible – Gummies (10 ct)", members[2].id],
    ["Jan 31, 2026 3:59 PM", "Member check-in", "Member visit", members[0].id]
  ].map(row => ({ date: row[0], event: row[1], details: row[2], who: row[3] }));
  return {
    members, products, sales, purchases, expenses, activity,
    batches: [{ batch: "BT-2026-010", product: "Flower – Premium (3.5 g)", qty: 40, expires: "2026-06-30", status: "Active" }],
    transfers: [{ from: "Sales Floor", to: "Backroom", product: "Tincture – 30 mL", qty: 5, date: "Jan 30, 2026" }],
    adjustments: [{ product: "Flower – Premium (3.5 g)", change: -2, reason: "Count correction", date: "Jan 30, 2026" }],
    shifts: STAFF.map((name, i) => ({
      name, role: i === 0 ? "Manager" : "Budtender",
      location: i % 2 ? "Backroom" : "Sales Floor",
      start: i % 2 ? "10:00 AM" : "9:00 AM", on: i < 3
    })),
    locations: [
      { club: CLUBS[index], location: "Sales Floor", type: "Sales", status: "Active" },
      { club: CLUBS[index], location: "Backroom", type: "Operations", status: "Active" }
    ],
    performance: [380, 430, 405, 520, 645, 510, 425].map(sales => ({ sales, checkins: 45 + Math.round(random() * 25) })),
    kpi: { checkins: 48 - index * 7, sales: 425 - index * 60, staff: 6 - index, count: 132 - index * 18 }
  };
}

let S = { club: 0, clubs: CLUBS.map((_, i) => seedClub(i)) };
let UI = { selectedMember: 0, search: "", filter1: "", filter2: "", tab: "Products", range: 30 };

async function loadData() {
  if (ipcRenderer) {
    const stored = await ipcRenderer.invoke("data-load");
    if (stored && stored.clubs) S = stored;
  } else {
    const stored = localStorage.getItem("eden_v1") || localStorage.getItem("terpteams_v1");
    if (stored) S = JSON.parse(stored);
  }
  draw();
}

async function saveData() {
  if (ipcRenderer) await ipcRenderer.invoke("data-save", S);
  else localStorage.setItem("eden_v1", JSON.stringify(S));
}

const page = document.body.dataset.page || "overview";
const clubData = () => S.clubs[S.club];
const money = value => "$" + Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
const options = (items, selected = "") => items.map(item => `<option value="${escapeHtml(item)}" ${item === selected ? "selected" : ""}>${escapeHtml(item)}</option>`).join("");
const table = (headers, rows) => `<table><thead><tr>${headers.map(header => `<th>${header}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
const row = cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`;
const now = () => new Date().toLocaleString("en-US", { month: "short", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" });

function shell(title, content) {
  const nav = NAV.map(([file, label, icon]) => `<a href="${file}" class="${label.toLowerCase() === page ? "active" : ""}"><span class="nav-icon">${icon}</span>${label}</a>`).join("");
  const clubButtons = CLUBS.map((club, i) => `<button class="${i === S.club ? "on" : ""}" onclick="setClub(${i})">${club}</button>`).join("");
  document.getElementById("app").innerHTML = `
    <aside class="sidebar"><div class="logo"><img src="eden-logo-lockup.png" alt="EDEN"></div><nav>${nav}</nav></aside>
    <main class="main"><header class="top"><h1>${title}</h1><div class="club-picker"><span>Club:</span><div class="seg">${clubButtons}</div><span class="club-name">${CLUBS[S.club] === "710" ? "Downtown" : CLUBS[S.club]}</span><span class="club-name">${CLUBS[S.club] === "710" ? "Riverside" : ""}</span><button class="user">♙</button></div></header>${content}</main>`;
}

function setClub(index) {
  S.club = index;
  UI.search = "";
  UI.selectedMember = 0;
  saveData();
  draw();
}

function canvasContext(id) {
  const canvas = document.getElementById(id);
  const width = canvas.clientWidth;
  const height = canvas.height;
  canvas.width = width;
  return { context: canvas.getContext("2d"), width, height };
}

function drawOverview() {
  const d = clubData();
  const kpi = d.kpi;
  const low = d.products.filter(product => product.stock <= product.threshold);
  const activity = d.activity.slice(0, 6).map(item => row([item.date, item.event, item.details, item.who]));
  shell("Overview", `
    <section class="section-head"><h2>Today at ${CLUBS[S.club]}</h2><button class="btn" onclick="location.href='operations.html'">View operations</button></section>
    <div class="kpis"><div>Member check-ins<b>${kpi.checkins}</b></div><div>Product sales<b>${money(kpi.sales)}</b></div><div>Staff on shift<b>${kpi.staff}</b></div><div>Today's activity count<b>${kpi.count}</b></div></div>
    <div class="grid-two overview-grid"><section><h2>7-day performance</h2><canvas id="overview-chart" height="255"></canvas></section><section><h2>Low stock</h2>${table(["Product", "On hand", "Threshold"], low.map(product => row([product.name, product.stock, product.threshold])))}</section></div>
    <section><h2>Recent activity</h2>${table(["Date & time", "Event", "Details", "Member / Staff"], activity)}</section>`);
  drawOverviewChart();
}

function drawOverviewChart() {
  const d = clubData();
  const { context, width, height } = canvasContext("overview-chart");
  const data = d.performance;
  const pad = 48;
  const chartWidth = width - pad - 35;
  const barWidth = chartWidth / 7;
  context.clearRect(0, 0, width, height);
  context.font = "12px Arial";
  context.fillStyle = "#f2ecdc";
  context.strokeStyle = "#453719";
  context.lineWidth = 1;
  for (let i = 0; i <= 700; i += 100) {
    const y = height - 28 - i / 700 * (height - 55);
    context.beginPath();
    context.moveTo(pad, y);
    context.lineTo(width - 25, y);
    context.stroke();
  }
  data.forEach((item, i) => {
    const barHeight = item.sales / 700 * (height - 55);
    context.fillStyle = "#d7ad45";
    context.fillRect(pad + i * barWidth + 8, height - 28 - barHeight, barWidth - 16, barHeight);
    context.fillStyle = "#f2ecdc";
    context.fillText(`Jan ${25 + i}`, pad + i * barWidth + 8, height - 8);
  });
  context.strokeStyle = "#91ad70";
  context.lineWidth = 3;
  context.beginPath();
  data.forEach((item, i) => {
    const x = pad + i * barWidth + barWidth / 2;
    const y = height - 28 - item.checkins / 80 * (height - 55);
    i ? context.lineTo(x, y) : context.moveTo(x, y);
  });
  context.stroke();
}

function drawMembers() {
  const d = clubData();
  const list = d.members.filter(member =>
    `${member.name} ${member.id}`.toLowerCase().includes(UI.search.toLowerCase()) &&
    (!UI.filter1 || member.plan === UI.filter1) &&
    (!UI.filter2 || member.status === UI.filter2));
  const selected = d.members[UI.selectedMember] || d.members[0];
  const activity = d.activity.filter(item => item.who === selected.id).slice(0, 4);
  shell("Members", `
    <div class="two-column">
      <section><div class="toolbar"><input id="member-search" value="${escapeHtml(UI.search)}" placeholder="Search members" oninput="UI.search=this.value;drawMembers()">
      <select onchange="UI.filter1=this.value;drawMembers()"><option value="">All memberships</option>${options(["Premium", "Standard"], UI.filter1)}</select>
      <select onchange="UI.filter2=this.value;drawMembers()"><option value="">All statuses</option>${options(["Active", "Inactive"], UI.filter2)}</select>
      <button class="btn" onclick="addMember()">Add member</button></div>
      ${table(["Member ID", "Name", "Membership", "Last check-in", "Balance", "Status"], list.map(member => row([
        member.id, member.name, member.plan, member.last, money(member.balance),
        `<span class="tag">${member.status}</span>`
      ])).map((html, i) => html.replace("<tr>", `<tr onclick="selectMember('${list[i].id}')" class="${list[i] === selected ? "selected" : ""}">`)))}
      </section>
      <aside class="details"><h2>Member profile</h2><div class="profile-grid"><span>Member ID</span><b>${selected.id}</b><span>Name</span><b>${selected.name}</b><span>Membership</span><b>${selected.plan}</b><span>Status</span><b><span class="tag">${selected.status}</span></b><span>Last check-in</span><b>${selected.last}</b><span>Balance</span><b>${money(selected.balance)}</b></div>
      <div class="actions"><button class="btn outline" onclick="checkIn()">Check-in now</button><button class="btn outline" onclick="deleteMember()">Delete</button></div>
      <h3>Recent activity</h3>${table(["Date", "Event"], activity.map(item => row([item.date, item.event])))}
      <h3>Notes</h3><textarea rows="5" onchange="saveMemberNote(this.value)">${escapeHtml(selected.notes)}</textarea></aside>
    </div>`);
}

function selectMember(id) {
  UI.selectedMember = clubData().members.findIndex(member => member.id === id);
  drawMembers();
}

function drawInventory() {
  const d = clubData();
  const categories = [...new Set(d.products.map(product => product.cat))];
  const locations = [...new Set(d.products.map(product => product.loc))];
  const list = d.products.filter(product =>
    `${product.name} ${product.sku}`.toLowerCase().includes(UI.search.toLowerCase()) &&
    (!UI.filter1 || product.cat === UI.filter1) &&
    (!UI.filter2 || product.loc === UI.filter2));
  const tabs = ["Products", "Batches", "Transfers", "Adjustments"].map(tab =>
    `<a class="${UI.tab === tab ? "active" : ""}" onclick="setInventoryTab('${tab}')">${tab}</a>`).join("");
  let content = "";
  if (UI.tab === "Products") {
    content = `<div class="toolbar"><input value="${escapeHtml(UI.search)}" placeholder="Search inventory" oninput="UI.search=this.value;drawInventory()">
      <select onchange="UI.filter1=this.value;drawInventory()"><option value="">All categories</option>${options(categories, UI.filter1)}</select>
      <select onchange="UI.filter2=this.value;drawInventory()"><option value="">All locations</option>${options(locations, UI.filter2)}</select>
      <button class="btn" onclick="addProduct()">Add product</button><span class="summary">Stock: ${d.products.reduce((sum, product) => sum + product.stock, 0).toLocaleString()}</span><span class="summary">Low stock: ${d.products.filter(product => product.stock <= product.threshold).length}</span></div>
      ${table(["Product", "SKU", "Category", "Stock", "Cost", "Location", "Status"], list.map(product => row([
        product.name, product.sku, product.cat,
        `<button class="mini" onclick="adjustStock('${product.sku}',-1)">−</button> ${product.stock} <button class="mini" onclick="adjustStock('${product.sku}',1)">+</button>`,
        money(product.cost), product.loc,
        product.stock <= product.threshold ? '<span class="tag low">Low stock</span>' : '<span class="tag">In stock</span>'
      ])))}`;
  } else if (UI.tab === "Batches") {
    content = table(["Batch", "Product", "Quantity", "Expires", "Status"], d.batches.map(batch => row([batch.batch, batch.product, batch.qty, batch.expires, `<span class="tag">${batch.status}</span>`])));
  } else if (UI.tab === "Transfers") {
    content = table(["Date", "From", "To", "Product", "Quantity"], d.transfers.map(item => row([item.date, item.from, item.to, item.product, item.qty])));
  } else {
    content = table(["Date", "Product", "Change", "Reason"], d.adjustments.map(item => row([item.date, item.product, item.change, item.reason])));
  }
  shell("Inventory", `<div class="tabs">${tabs}</div>${content}`);
}

function setInventoryTab(tab) {
  UI.tab = tab;
  drawInventory();
}

function drawSales() {
  const d = clubData();
  const list = d.sales.filter(sale =>
    `${sale.member} ${sale.product} ${sale.staff}`.toLowerCase().includes(UI.search.toLowerCase()));
  shell("Sales", `
    <div class="two-column">
      <section><h2>Sales history</h2><div class="toolbar"><input value="${escapeHtml(UI.search)}" placeholder="Search sales" oninput="UI.search=this.value;drawSales()"></div>
      ${table(["Date / time", "Member", "Product", "Qty", "Club", "Staff", "Total"], list.map(sale => row([sale.date, sale.member, sale.product, sale.qty, sale.club, sale.staff, money(sale.total)])))}</section>
      <aside class="details"><h2>New sale</h2><label>Member</label><select id="sale-member">${options(d.members.map(member => member.name))}</select>
      <label>Product</label><select id="sale-product" onchange="calculateSale()">${d.products.map(product => `<option value="${product.sku}">${escapeHtml(product.name)}</option>`).join("")}</select>
      <label>Quantity</label><input id="sale-quantity" type="number" min="1" value="1" oninput="calculateSale()">
      <label>Club</label><select id="sale-club">${options(CLUBS, CLUBS[S.club])}</select>
      <label>Staff</label><select id="sale-staff">${options(STAFF)}</select>
      <div class="total"><span>Total</span><b id="sale-total">${money(0)}</b></div><button class="btn full" onclick="recordSale()">Record sale</button></aside>
    </div>`);
  calculateSale();
}

function calculateSale() {
  const product = clubData().products.find(item => item.sku === document.getElementById("sale-product")?.value);
  const quantity = Number(document.getElementById("sale-quantity")?.value || 0);
  const total = document.getElementById("sale-total");
  if (product && total) total.textContent = money(product.price * quantity);
}

function drawPurchases() {
  const d = clubData();
  shell("Purchases", `
    <div class="two-column">
      <section><h2>Purchase history</h2>${table(["Date", "Supplier", "Club", "Line items", "Category", "Total cost"], d.purchases.map(purchase => row([purchase.date, purchase.supplier, purchase.club, purchase.items, purchase.cat, money(purchase.total)])))}</section>
      <aside class="details"><h2>New purchase</h2><label>Supplier</label><select id="purchase-supplier">${options(SUPPLIERS)}</select>
      <label>Purchase date</label><input id="purchase-date" type="date"><label>Club</label><select id="purchase-club">${options(CLUBS, CLUBS[S.club])}</select>
      <label>Line items</label><div id="purchase-lines">${[0, 1, 2].map(() => `<div class="purchase-line"><select class="purchase-product">${d.products.map(product => `<option value="${product.sku}">${escapeHtml(product.name)}</option>`).join("")}</select><input class="purchase-qty" type="number" min="1" value="1" oninput="calculatePurchase()"><input class="purchase-cost" type="number" min="0" step="0.01" value="0" oninput="calculatePurchase()"></div>`).join("")}</div>
      <div class="total"><span>Total cost</span><b id="purchase-total">${money(0)}</b></div><button class="btn full" onclick="savePurchase()">Save purchase</button></aside>
    </div>`);
  calculatePurchase();
}

function calculatePurchase() {
  let total = 0;
  document.querySelectorAll(".purchase-cost").forEach(input => total += Number(input.value || 0));
  const element = document.getElementById("purchase-total");
  if (element) element.textContent = money(total);
}

function drawExpenses() {
  const d = clubData();
  shell("Expenses", `
    <div class="two-column">
      <section><h2>Expense history</h2>${table(["Date", "Supplier", "Club", "Category", "Cost", "Status"], d.expenses.map(expense => row([expense.date, expense.supplier, expense.club, expense.cat, money(expense.cost), expense.status])))}</section>
      <aside class="details"><h2>New expense</h2><label>Supplier</label><input id="expense-supplier" placeholder="Supplier name">
      <label>Expense date</label><input id="expense-date" type="date"><label>Club</label><select id="expense-club">${options(CLUBS, CLUBS[S.club])}</select>
      <label>Category</label><select id="expense-category">${options(EXPENSE_CATEGORIES)}</select>
      <label>Amount</label><input id="expense-amount" type="number" min="0" step="0.01" placeholder="$0.00">
      <label>Notes</label><textarea id="expense-notes" rows="4" placeholder="Enter notes"></textarea><button class="btn full" onclick="saveExpense()">Save expense</button></aside>
    </div>`);
}

function drawOperations() {
  const d = clubData();
  const checklist = [
    ["Open registers", "Jordan P.", "Done"],
    ["Count sales floor stock", "K. Ellis", "Done"],
    ["Restock backroom", "L. Park", "Pending"],
    ["Close-out report", "M. Chen", "Pending"]
  ];
  shell("Operations", `
    <h2>Staff today</h2>${table(["Staff", "Role", "Location", "Start", "Status", ""], d.shifts.map((shift, i) => row([
      shift.name, shift.role, shift.location, shift.start,
      `<span class="tag ${shift.on ? "" : "low"}">${shift.on ? "On shift" : "Off"}</span>`,
      `<button class="btn outline" onclick="toggleShift(${i})">${shift.on ? "Clock out" : "Clock in"}</button>`
    ])))}
    <div class="grid-two operations-grid"><section><h2>Daily checklist</h2>${table(["Task", "Owner", "Status"], checklist.map(item => row([item[0], item[1], `<span class="tag ${item[2] === "Done" ? "" : "low"}">${item[2]}</span>`])))}</section>
    <section><h2>Locations</h2>${table(["Location", "Type"], d.locations.map(location => row([location.location, location.type])))}</section></div>`);
}

function drawInsights() {
  const d = clubData();
  const factor = UI.range === 7 ? 0.26 : UI.range === 90 ? 2.7 : 1;
  const salesRevenue = d.sales.reduce((sum, sale) => sum + sale.total, 0) * factor;
  const units = d.sales.reduce((sum, sale) => sum + sale.qty, 0) * factor;
  const top = d.products.map(product => {
    const sold = d.sales.filter(sale => sale.sku === product.sku).reduce((sum, sale) => sum + sale.qty, 0) * factor;
    return { product: product.name, units: sold, revenue: sold * product.price };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  shell("Insights", `
    <div class="toolbar range-toolbar"><label>Date range</label><select onchange="UI.range=Number(this.value);drawInsights()"><option value="7" ${UI.range === 7 ? "selected" : ""}>Last 7 days</option><option value="30" ${UI.range === 30 ? "selected" : ""}>Last 30 days</option><option value="90" ${UI.range === 90 ? "selected" : ""}>Last 90 days</option></select></div>
    <div class="grid-two insights-charts"><section class="box"><h3>Sales trend</h3><canvas id="sales-chart" height="230"></canvas></section><section class="box"><h3>Member visits</h3><canvas id="visits-chart" height="230"></canvas></section></div>
    <div class="grid-three"><section class="box"><h3>Top products</h3>${table(["Product", "Revenue", "Units sold"], top.map(item => row([item.product, money(item.revenue), item.units.toFixed(0)])))}</section>
    <section class="box"><h3>Activity by day</h3>${table(["Day", "Revenue", "Units", "Visits"], days.map((day, i) => row([day, money(salesRevenue * [0.12,0.13,0.14,0.15,0.19,0.16,0.11][i]), Math.round(units * [0.12,0.13,0.14,0.15,0.19,0.16,0.11][i]), Math.round(d.kpi.checkins * [0.12,0.13,0.14,0.15,0.19,0.16,0.11][i])])))}</section>
    <section class="box summary-box"><h3>Operational summary</h3><span>Revenue</span><b>${money(salesRevenue)}</b><span>Units sold</span><b>${Math.round(units).toLocaleString()}</b><p>Sales calculated from recorded transactions.<br>Top product: ${top[0]?.product || "—"}.</p></section></div>`);
  drawInsightCharts();
}

function drawInsightCharts() {
  const salesCanvas = document.getElementById("sales-chart");
  const visitsCanvas = document.getElementById("visits-chart");
  if (!salesCanvas || !visitsCanvas) return;
  const d = clubData();
  const labels = d.sales.slice(0, UI.range).reverse();
  const revenues = labels.map(sale => sale.total);
  const values = revenues.length ? revenues : [0];

  let width = salesCanvas.clientWidth;
  salesCanvas.width = width;
  const context = salesCanvas.getContext("2d");
  context.clearRect(0, 0, width, 230);
  context.strokeStyle = "#d4a64a";
  context.lineWidth = 2;
  context.beginPath();
  const max = Math.max(...values, 1);
  values.forEach((value, i) => {
    const x = 35 + i / Math.max(values.length - 1, 1) * (width - 55);
    const y = 210 - value / max * 170;
    i ? context.lineTo(x, y) : context.moveTo(x, y);
  });
  context.stroke();

  width = visitsCanvas.clientWidth;
  visitsCanvas.width = width;
  const visitContext = visitsCanvas.getContext("2d");
  visitContext.clearRect(0, 0, width, 230);
  visitContext.fillStyle = "#d4a64a";
  const count = 30;
  for (let i = 0; i < count; i++) {
    const value = 100 + (i * 13 + S.club * 31) % 260;
    const barWidth = (width - 40) / count;
    visitContext.fillRect(20 + i * barWidth, 210 - value / 400 * 180, Math.max(barWidth - 2, 1), value / 400 * 180);
  }
}

function drawSettings() {
  shell("Settings", `
    <section><div class="section-head"><h2>Club workspaces</h2><button class="btn" onclick="addClub()">Add club</button></div><small>Separate data &amp; access</small>${table(["Club", "Workspace", "Access", "Status"], CLUBS.map(club => row([club, `Club Workspace – ${club}`, "Individual access", '<span class="tag">Active</span>'])))}</section>
    <div class="grid-two"><section><h2>Team roles</h2>${table(["Role", "Access scope", "Club access"], [["Owner", "Full access", "All clubs"], ["Manager", "Operations & inventory", "Selected clubs"], ["Staff", "Daily operations", "Selected clubs"], ["Viewer", "Read-only", "Selected clubs"]].map(role => row(role)))}</section>
    <aside class="details"><h2>Account security</h2>${table(["Setting", "Status", ""], [["Password", "Last updated: Jan 10, 2026", '<button class="btn outline">Update</button>'], ["Two-factor authentication", "Enabled", '<button class="btn outline">Manage</button>'], ["Active sessions", "3 sessions", '<button class="btn outline">Review</button>'], ["Account recovery", "Verified", '<button class="btn outline">Manage</button>']].map(item => row(item)))}
    <h3>Data &amp; backup</h3><div class="backup-actions"><button class="btn outline" onclick="exportBackup()">Export backup</button><button class="btn outline" onclick="importBackup()">Import backup</button><button class="btn outline" onclick="exportCSV('members')">Export members CSV</button><button class="btn outline" onclick="exportCSV('sales')">Export sales CSV</button></div></aside></div>
    <div class="grid-two"><section><h2>Operating locations</h2>${table(["Club", "Location", "Type", "Status"], CLUBS.flatMap(club => [["Sales Floor", "Sales"], ["Backroom", "Operations"]].map(location => [club, location[0], location[1], '<span class="tag">Active</span>'])).map(location => row(location)))}</section>
    <aside class="details"><h2>Manage access</h2><label>User</label><select>${options(["Jordan Miller", "K. Ellis", "L. Park"])}</select><label>Role</label><select>${options(["Manager", "Owner", "Staff", "Viewer"], "Manager")}</select><label>Club access</label><select>${options(["710, Downtown", "Riverside", "All clubs"], "710, Downtown")}</select><div class="actions"><button class="btn outline">Cancel</button><button class="btn" onclick="saveData()">Save changes</button></div></aside></div>`);
}

function addActivity(event, details, who) {
  clubData().activity.unshift({ date: now(), event, details, who });
  clubData().activity = clubData().activity.slice(0, 30);
}

function addMember() {
  const name = prompt("Nombre del nuevo miembro:");
  if (!name) return;
  const id = `M-${10000 + Math.floor(Math.random() * 999)}`;
  clubData().members.unshift({ id, name: name.trim(), plan: "Standard", last: "—", balance: 0, status: "Active", notes: "" });
  UI.selectedMember = 0;
  saveData();
  drawMembers();
}

function saveMemberNote(notes) {
  clubData().members[UI.selectedMember].notes = notes;
  saveData();
}

function deleteMember() {
  if (!confirm("¿Eliminar este miembro?")) return;
  clubData().members.splice(UI.selectedMember, 1);
  UI.selectedMember = 0;
  saveData();
  drawMembers();
}

function checkIn() {
  const member = clubData().members[UI.selectedMember];
  member.last = now();
  clubData().kpi.checkins++;
  clubData().kpi.count++;
  addActivity("Member check-in", "Member visit", member.id);
  saveData();
  drawMembers();
}

function addProduct() {
  const name = prompt("Nombre del producto:");
  if (!name) return;
  const category = prompt("Categoría:", "Flower") || "Flower";
  const stock = Number(prompt("Stock inicial:", "10") || 10);
  const cost = Number(prompt("Coste:", "10") || 10);
  clubData().products.unshift({
    name: name.trim(),
    sku: `NEW-${Math.floor(1000 + Math.random() * 9000)}`,
    cat: category,
    stock,
    cost,
    loc: "Sales Floor",
    threshold: 10,
    price: cost * 2
  });
  saveData();
  drawInventory();
}

function adjustStock(sku, change) {
  const product = clubData().products.find(item => item.sku === sku);
  if (!product) return;
  product.stock = Math.max(0, product.stock + change);
  clubData().adjustments.unshift({
    date: now(),
    product: product.name,
    change,
    reason: "Manual adjustment"
  });
  addActivity("Stock adjustment", `${product.name} ${change > 0 ? "+" : ""}${change}`, "Staff");
  saveData();
  drawInventory();
}

function recordSale() {
  const d = clubData();
  const sku = document.getElementById("sale-product").value;
  const product = d.products.find(item => item.sku === sku);
  const quantity = Number(document.getElementById("sale-quantity").value);
  if (!quantity || quantity < 1) return alert("La cantidad debe ser mayor que 0.");
  if (quantity > product.stock) return alert(`No hay stock suficiente. Quedan ${product.stock}.`);
  const memberName = document.getElementById("sale-member").value;
  const member = d.members.find(item => item.name === memberName);
  const total = product.price * quantity;
  product.stock -= quantity;
  d.sales.unshift({
    date: now(),
    member: memberName,
    product: product.name,
    sku,
    qty: quantity,
    club: document.getElementById("sale-club").value,
    staff: document.getElementById("sale-staff").value,
    total
  });
  d.kpi.sales += total;
  d.kpi.count++;
  addActivity("Product sale", product.name, member?.id || memberName);
  saveData();
  drawSales();
}

function savePurchase() {
  const d = clubData();
  const lines = [...document.querySelectorAll(".purchase-line")].filter(line => Number(line.querySelector(".purchase-qty").value) > 0);
  if (!lines.length) return alert("Añade al menos una línea.");
  const date = document.getElementById("purchase-date").value || now();
  const supplier = document.getElementById("purchase-supplier").value;
  const club = document.getElementById("purchase-club").value;
  let total = 0;
  let category = "General";
  lines.forEach(line => {
    const sku = line.querySelector(".purchase-product").value;
    const quantity = Number(line.querySelector(".purchase-qty").value);
    const cost = Number(line.querySelector(".purchase-cost").value);
    const product = d.products.find(item => item.sku === sku);
    if (product) {
      product.stock += quantity;
      category = product.cat;
    }
    total += cost * quantity;
  });
  d.purchases.unshift({ date, supplier, club, items: lines.length, cat: category, total });
  addActivity("Purchase received", `${lines.length} line items`, supplier);
  saveData();
  drawPurchases();
}

function saveExpense() {
  const supplier = document.getElementById("expense-supplier").value.trim();
  const amount = Number(document.getElementById("expense-amount").value);
  if (!supplier || amount <= 0) return alert("Pon proveedor e importe.");
  clubData().expenses.unshift({
    date: document.getElementById("expense-date").value || now(),
    supplier,
    club: document.getElementById("expense-club").value,
    cat: document.getElementById("expense-category").value,
    cost: amount,
    status: "Approved",
    notes: document.getElementById("expense-notes").value
  });
  addActivity("Expense recorded", supplier, "Staff");
  saveData();
  drawExpenses();
}

function toggleShift(index) {
  const shift = clubData().shifts[index];
  shift.on = !shift.on;
  shift.start = now();
  clubData().kpi.staff = clubData().shifts.filter(item => item.on).length;
  addActivity(`Staff clock-${shift.on ? "in" : "out"}`, shift.on ? "Shift start" : "Shift end", shift.name);
  saveData();
  drawOperations();
}

async function exportBackup() {
  if (ipcRenderer) await ipcRenderer.invoke("backup-export", S);
  else {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "eden-backup.json";
    link.click();
  }
}

async function importBackup() {
  if (!ipcRenderer) return alert("La importación de archivos está disponible en la aplicación de escritorio.");
  const data = await ipcRenderer.invoke("backup-import");
  if (!data || !data.clubs) return alert("El archivo no contiene una copia válida.");
  S = data;
  await saveData();
  draw();
}

async function exportCSV(type) {
  const d = clubData();
  let headers = [];
  let rows = [];
  if (type === "members") {
    headers = ["Member ID", "Name", "Membership", "Status", "Balance"];
    rows = d.members.map(member => [member.id, member.name, member.plan, member.status, member.balance]);
  } else {
    headers = ["Date", "Member", "Product", "Quantity", "Club", "Staff", "Total"];
    rows = d.sales.map(sale => [sale.date, sale.member, sale.product, sale.qty, sale.club, sale.staff, sale.total]);
  }
  const csv = [headers, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
  if (ipcRenderer) await ipcRenderer.invoke("csv-export", csv, `eden-${type}.csv`);
  else {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `eden-${type}.csv`;
    link.click();
  }
}

function addClub() {
  alert("Las tres ubicaciones de ejemplo ya están configuradas. Cada club conserva sus propios datos.");
}

function draw() {
  if (page === "overview") drawOverview();
  else if (page === "members") drawMembers();
  else if (page === "inventory") drawInventory();
  else if (page === "sales") drawSales();
  else if (page === "purchases") drawPurchases();
  else if (page === "expenses") drawExpenses();
  else if (page === "operations") drawOperations();
  else if (page === "insights") drawInsights();
  else if (page === "settings") drawSettings();
}

loadData();
