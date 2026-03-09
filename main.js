// CO/FWD Mapping (in syllabus order):
// CO1 Session 1-2: O(n) analytics loops for stock/sales calculations.
// CO1 Session 3: Linear Search usage for medicine ID search.
// CO1 Session 4: Bubble Sort usage for sorting by price.
// FWD: localStorage persistence, dashboard rendering, CSV export, sell/delete actions.
// File Comment: Inventory workflow logic for medicines page and dashboard analytics.
// Syllabus Link: CO1 Session 3 (Linear Search) and Session 4 (Bubble Sort) are used in this file.
let medicines = [];
let sortAscending = true;

// CO3 – JavaScript Arrays and Objects (inventory data model)
const MEDICINE_KEY = "medicines";
const LEGACY_MEDICINE_KEYS = ["medstore_medicines"];
const LOW_STOCK_THRESHOLD = 10;

const el = {
  form: null,
  id: null,
  name: null,
  price: null,
  quantity: null,
  searchId: null,
  searchBtn: null,
  sortBtn: null,
  resetBtn: null,
  exportBtn: null,
  tableBody: null,
  searchResult: null,
  lowStockAlerts: null,
  currentUser: null,
  stockUnits: null,
  soldUnits: null,
  inventoryValue: null,
  revenueValue: null,
  lowStockCount: null,
  reportTotalMedicines: null,
  reportTotalSold: null,
  reportInventoryValue: null,
  reportRevenue: null,
  reportMostSold: null,
  reportLeastSold: null,
  count: null,
  value: null,
  low: null,
  totalUnits: null,
  avgPrice: null,
  topMedicine: null
};

// CO4 – DOM Manipulation (cache all required elements)
function initElements() {
  el.form = document.getElementById("medicineForm");
  el.id = document.getElementById("id");
  el.name = document.getElementById("name");
  el.price = document.getElementById("price");
  el.quantity = document.getElementById("quantity");
  el.searchId = document.getElementById("searchId");
  el.searchBtn = document.getElementById("searchBtn");
  el.sortBtn = document.getElementById("sortBtn");
  el.resetBtn = document.getElementById("resetBtn");
  el.exportBtn = document.getElementById("exportBtn");
  el.tableBody = document.getElementById("tableBody");
  el.searchResult = document.getElementById("searchResult");
  el.lowStockAlerts = document.getElementById("lowStockAlerts");
  el.currentUser = document.getElementById("currentUser");

  el.stockUnits = document.getElementById("stockUnits");
  el.soldUnits = document.getElementById("soldUnits");
  el.inventoryValue = document.getElementById("inventoryValue");
  el.revenueValue = document.getElementById("revenueValue");
  el.lowStockCount = document.getElementById("lowStockCount");

  el.reportTotalMedicines = document.getElementById("reportTotalMedicines");
  el.reportTotalSold = document.getElementById("reportTotalSold");
  el.reportInventoryValue = document.getElementById("reportInventoryValue");
  el.reportRevenue = document.getElementById("reportRevenue");
  el.reportMostSold = document.getElementById("reportMostSold");
  el.reportLeastSold = document.getElementById("reportLeastSold");

  el.count = document.getElementById("count");
  el.value = document.getElementById("value");
  el.low = document.getElementById("low");
  el.totalUnits = document.getElementById("totalUnits");
  el.avgPrice = document.getElementById("avgPrice");
  el.topMedicine = document.getElementById("topMedicine");
}

// CO3 – JavaScript Objects (normalize medicine object structure)
function normalizeMedicine(item) {
  return {
    id: Number.parseInt(item.id, 10),
    name: String(item.name || "").trim(),
    price: Number.parseFloat(item.price) || 0,
    quantity: Number.parseInt(item.quantity, 10) || 0,
    sold: Number.parseInt(item.sold, 10) || 0
  };
}

// CO4 – localStorage Persistence (load inventory on page startup)
function loadMedicines() {
  const raw = localStorage.getItem(MEDICINE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      medicines = Array.isArray(parsed) ? parsed.map(normalizeMedicine) : [];
      return;
    } catch (_) {
      medicines = [];
      return;
    }
  }

  for (const key of LEGACY_MEDICINE_KEYS) {
    const legacyRaw = localStorage.getItem(key);
    if (!legacyRaw) {
      continue;
    }

    try {
      const parsed = JSON.parse(legacyRaw);
      medicines = Array.isArray(parsed) ? parsed.map(normalizeMedicine) : [];
      saveMedicines();
      return;
    } catch (_) {
      medicines = [];
      return;
    }
  }

  medicines = [];
}

// CO4 – localStorage Persistence (save after add/sell/delete/sort)
function saveMedicines() {
  localStorage.setItem(MEDICINE_KEY, JSON.stringify(medicines));
}

// CO3 – Arithmetic Calculations (currency formatting for UI values)
function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

// CO1 – Fundamentals and Analysis (aggregate O(n) analytics metrics)
function getMetrics() {
  const totalMedicines = medicines.reduce((sum, med) => sum + med.quantity, 0);
  const totalSold = medicines.reduce((sum, med) => sum + med.sold, 0);
  const inventoryValue = medicines.reduce((sum, med) => sum + med.price * med.quantity, 0);
  const revenue = medicines.reduce((sum, med) => sum + med.price * med.sold, 0);
  const lowStockList = medicines.filter((med) => med.quantity < LOW_STOCK_THRESHOLD);
  const avgPrice = medicines.length === 0
    ? 0
    : medicines.reduce((sum, med) => sum + med.price, 0) / medicines.length;

  const sortedBySold = [...medicines].sort((a, b) => b.sold - a.sold);
  const mostSold = sortedBySold.find((med) => med.sold > 0) || null;
  const leastSold = [...medicines]
    .sort((a, b) => a.sold - b.sold)
    .find((med) => med.sold >= 0) || null;

  return {
    totalMedicines,
    totalSold,
    inventoryValue,
    revenue,
    lowStockList,
    avgPrice,
    mostSold,
    leastSold
  };
}

// CO4 – Dynamic UI Updates
function setText(node, text) {
  if (node) {
    node.textContent = text;
  }
}

// CO4 – Dynamic UI Updates (low-stock warning section)
function renderLowStockAlerts(lowStockList) {
  if (!el.lowStockAlerts) {
    return;
  }

  if (lowStockList.length === 0) {
    el.lowStockAlerts.innerHTML = '<p class="muted">All medicines are above low-stock threshold.</p>';
    return;
  }

  el.lowStockAlerts.innerHTML = lowStockList
    .map((med) => `<p class="warning-text">Low Stock: ${med.name} (Qty: ${med.quantity})</p>`)
    .join("");
}

// CO4 – Dynamic UI Updates (inventory table rendering)
function renderTable() {
  if (!el.tableBody) {
    return;
  }

  if (medicines.length === 0) {
    el.tableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No medicines added yet.</td></tr>';
    return;
  }

  el.tableBody.innerHTML = medicines
    .map((med) => {
      const isLowStock = med.quantity < LOW_STOCK_THRESHOLD;
      const status = isLowStock ? "Low Stock" : "Healthy";
      return `
        <tr class="${isLowStock ? "low-stock-row" : ""}">
          <td>${med.id}</td>
          <td>${med.name}</td>
          <td>${formatCurrency(med.price)}</td>
          <td>${med.quantity}</td>
          <td>${med.sold}</td>
          <td>${status}</td>
          <td>
            <div class="actions-inline">
              <button type="button" onclick="sellMedicine(${med.id})"><i class="fa-solid fa-cash-register"></i> Sell</button>
              <button class="danger-btn" type="button" onclick="removeMedicine(${med.id})"><i class="fa-solid fa-trash"></i> Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// CO4 – Dynamic UI Updates (dashboard cards + report cards rendering)
function renderDashboard() {
  const metrics = getMetrics();

  setText(el.stockUnits, String(metrics.totalMedicines));
  setText(el.soldUnits, String(metrics.totalSold));
  setText(el.inventoryValue, formatCurrency(metrics.inventoryValue));
  setText(el.revenueValue, formatCurrency(metrics.revenue));
  setText(el.lowStockCount, String(metrics.lowStockList.length));

  setText(el.reportTotalMedicines, String(metrics.totalMedicines));
  setText(el.reportTotalSold, String(metrics.totalSold));
  setText(el.reportInventoryValue, formatCurrency(metrics.inventoryValue));
  setText(el.reportRevenue, formatCurrency(metrics.revenue));
  setText(el.reportMostSold, metrics.mostSold ? `${metrics.mostSold.name} (${metrics.mostSold.sold})` : "-");
  setText(el.reportLeastSold, metrics.leastSold ? `${metrics.leastSold.name} (${metrics.leastSold.sold})` : "-");

  // Backward compatibility for dashboard summary IDs in index.html
  setText(el.count, String(metrics.totalMedicines));
  setText(el.value, formatCurrency(metrics.inventoryValue));
  setText(el.low, String(metrics.lowStockList.length));
  setText(el.totalUnits, String(metrics.totalMedicines));
  setText(el.avgPrice, formatCurrency(metrics.avgPrice));
  setText(el.topMedicine, metrics.mostSold ? `${metrics.mostSold.name} (${metrics.mostSold.sold})` : "-");

  renderLowStockAlerts(metrics.lowStockList);
}

// CO4 – UI orchestration (render table + dashboard together)
function renderAll() {
  renderTable();
  renderDashboard();
}

// CO4 – Form Interactivity
function clearForm() {
  el.form?.reset();
  el.id?.focus();
}

// CO3 – Arrays/Objects + Conditions (add medicine operation)
function addMedicine() {
  const id = Number.parseInt(el.id?.value || "", 10);
  const name = (el.name?.value || "").trim();
  const price = Number.parseFloat(el.price?.value || "");
  const quantity = Number.parseInt(el.quantity?.value || "", 10);

  if (!Number.isInteger(id) || id <= 0 || !name || Number.isNaN(price) || price < 0 || !Number.isInteger(quantity) || quantity < 0) {
    alert("Enter valid ID, name, price, and quantity.");
    return;
  }

  if (medicines.some((med) => med.id === id)) {
    alert("Medicine ID already exists.");
    return;
  }

  medicines.push({ id, name, price, quantity, sold: 0 });
  saveMedicines();
  renderAll();
  clearForm();
  setText(el.searchResult, "Medicine added successfully.");
}

// CO3 – Arrays + Conditions (delete medicine operation)
function removeMedicine(id) {
  const nextList = medicines.filter((med) => med.id !== id);
  if (nextList.length === medicines.length) {
    return;
  }

  medicines = nextList;
  saveMedicines();
  renderAll();
  setText(el.searchResult, `Medicine ID ${id} deleted.`);
}

// CO3 – Arithmetic + Object update (sell medicine operation)
function sellMedicine(id) {
  const med = medicines.find((item) => item.id === id);
  if (!med) {
    return;
  }

  const qtyText = prompt(`Enter quantity to sell for ${med.name}. Available: ${med.quantity}`);
  if (qtyText === null) {
    return;
  }

  const sellQty = Number.parseInt(qtyText, 10);
  if (!Number.isInteger(sellQty) || sellQty <= 0) {
    alert("Enter a valid quantity.");
    return;
  }

  if (sellQty > med.quantity) {
    alert("Not enough stock available.");
    return;
  }

  med.quantity -= sellQty;
  med.sold += sellQty;
  saveMedicines();
  renderAll();
  setText(el.searchResult, `Sold ${sellQty} unit(s) of ${med.name}.`);
}

// CO1 – Searching Algorithm (Linear Search)
// Used to search medicine by ID in the inventory array.
function searchMedicine() {
  const key = Number.parseInt(el.searchId?.value || "", 10);

  if (!Number.isInteger(key) || key <= 0) {
    alert("Enter a valid Medicine ID to search.");
    return;
  }

  // CO1 (Session 3): Using Linear Search from searching.js
  const index = linearSearch(medicines, key);
  if (index === -1) {
    setText(el.searchResult, `Medicine ID ${key} not found.`);
    return;
  }

  const med = medicines[index];
  setText(
    el.searchResult,
    `Found: ${med.name} | Price: ${formatCurrency(med.price)} | Qty: ${med.quantity} | Sold: ${med.sold}`
  );
}

// CO1 – Sorting Algorithm (Bubble Sort)
// Used to sort medicines by price.
function sortByPrice() {
  if (medicines.length <= 1) {
    return;
  }

  // CO1 (Session 4): Using Bubble Sort from sorting.js
  const sorted = bubbleSort([...medicines]);
  medicines = sortAscending ? sorted : sorted.reverse();
  sortAscending = !sortAscending;

  saveMedicines();
  renderAll();

  if (el.sortBtn) {
    el.sortBtn.innerHTML = sortAscending
      ? '<i class="fa-solid fa-arrow-down-wide-short"></i> Sort by Price'
      : '<i class="fa-solid fa-arrow-up-wide-short"></i> Sort by Price';
  }
}

// CO4 – Form Interactivity
function resetSearch() {
  if (el.searchId) {
    el.searchId.value = "";
  }
  setText(el.searchResult, "");
}

// CO4 – Browser API Interactivity (CSV export download)
function downloadCsv() {
  const header = ["ID", "Name", "Price", "Quantity", "Sold"];
  const rows = medicines.map((med) => [med.id, med.name, med.price, med.quantity, med.sold]);
  const csv = [header, ...rows].map((row) => row.join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "inventory_report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

// CO4 – Event Handling
function attachEvents() {
  el.form?.addEventListener("submit", (event) => {
    event.preventDefault();
    addMedicine();
  });

  el.searchBtn?.addEventListener("click", searchMedicine);
  el.sortBtn?.addEventListener("click", sortByPrice);
  el.resetBtn?.addEventListener("click", resetSearch);
  el.exportBtn?.addEventListener("click", downloadCsv);
}

// CO4 – Initialization flow
(function init() {
  const page = document.body?.dataset?.page;
  const isEnabledPage = page === "dashboard" || page === "medicines";
  if (!isEnabledPage) {
    return;
  }

  initElements();
  loadMedicines();
  attachEvents();
  renderAll();

  const currentUser = localStorage.getItem(window.AUTH_KEYS?.currentUser || "currentUser");
  if (el.currentUser && currentUser) {
    el.currentUser.textContent = currentUser;
  }
})();

window.addMedicine = addMedicine;
window.searchMedicine = searchMedicine;
window.sortByPrice = sortByPrice;
window.removeMedicine = removeMedicine;
window.sellMedicine = sellMedicine;
window.downloadCsv = downloadCsv;

