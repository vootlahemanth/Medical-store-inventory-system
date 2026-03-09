// CO/FWD Mapping: FWD billing module; updates quantity and sold counters used in inventory analytics.
// File Comment: Billing workflow logic (cart-like bill items, totals, and stock deduction).
const MEDICINE_KEY = "medicines";
const BILL_HISTORY_KEY = "medstore_bill_history";
const GST_RATE = 0.05;

// CO3 – JavaScript Arrays and Objects (billing and medicine datasets)
let medicines = [];
let billItems = [];
let billHistory = [];

// CO4 – DOM Manipulation (billing page elements)
const billingEl = {
  customerName: null,
  medicineSelect: null,
  billQty: null,
  addBillItemBtn: null,
  checkoutBtn: null,
  clearBillBtn: null,
  billTableBody: null,
  billHistoryBody: null,
  subtotal: null,
  gst: null,
  grandTotal: null,
  billingMessage: null,
  currentUser: null
};

// CO4 – DOM Utility
function byId(id) {
  return document.getElementById(id);
}

// CO3 – Arithmetic Calculations (currency formatter)
function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

// CO4 – localStorage Persistence (load medicines and bill history)
function loadData() {
  try {
    medicines = JSON.parse(localStorage.getItem(MEDICINE_KEY) || "[]");
    if (!Array.isArray(medicines)) {
      medicines = [];
    }
  } catch (_) {
    medicines = [];
  }

  try {
    billHistory = JSON.parse(localStorage.getItem(BILL_HISTORY_KEY) || "[]");
    if (!Array.isArray(billHistory)) {
      billHistory = [];
    }
  } catch (_) {
    billHistory = [];
  }
}

// CO4 – localStorage Persistence (save medicines)
function saveMedicines() {
  localStorage.setItem(MEDICINE_KEY, JSON.stringify(medicines));
}

// CO4 – localStorage Persistence (save bill history)
function saveBillHistory() {
  localStorage.setItem(BILL_HISTORY_KEY, JSON.stringify(billHistory));
}

// CO4 – Dynamic UI Updates
function showMessage(text) {
  if (billingEl.billingMessage) {
    billingEl.billingMessage.textContent = text;
  }
}

// CO4 – DOM Updates (medicine dropdown rendering)
function updateMedicineOptions() {
  if (!billingEl.medicineSelect) {
    return;
  }

  if (medicines.length === 0) {
    billingEl.medicineSelect.innerHTML = "<option value=''>No medicines in inventory</option>";
    return;
  }

  const options = medicines
    .map(
      (med) =>
        `<option value="${med.id}">${med.name} | Stock: ${med.quantity} | ${formatCurrency(med.price)}</option>`
    )
    .join("");
  billingEl.medicineSelect.innerHTML = `<option value="">Select medicine</option>${options}`;
}

// CO3 – Arithmetic Calculations (bill totals)
function getTotals() {
  const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
  const gst = subtotal * GST_RATE;
  const grandTotal = subtotal + gst;
  return { subtotal, gst, grandTotal };
}

// CO4 – Dynamic UI Updates (current bill table + totals)
function renderBillItems() {
  if (!billingEl.billTableBody) {
    return;
  }

  if (billItems.length === 0) {
    billingEl.billTableBody.innerHTML = "<tr><td colspan='5' class='empty-state'>No bill items yet.</td></tr>";
  } else {
    billingEl.billTableBody.innerHTML = billItems
      .map(
        (item) => `
          <tr>
            <td>${item.name}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.total)}</td>
            <td><button type="button" class="danger-btn" onclick="removeBillItem(${item.id})">Remove</button></td>
          </tr>
        `
      )
      .join("");
  }

  const totals = getTotals();
  billingEl.subtotal.textContent = formatCurrency(totals.subtotal);
  billingEl.gst.textContent = formatCurrency(totals.gst);
  billingEl.grandTotal.textContent = formatCurrency(totals.grandTotal);
}

// CO4 – Dynamic UI Updates (recent bills table)
function renderBillHistory() {
  if (!billingEl.billHistoryBody) {
    return;
  }

  if (billHistory.length === 0) {
    billingEl.billHistoryBody.innerHTML = "<tr><td colspan='5' class='empty-state'>No completed bills yet.</td></tr>";
    return;
  }

  billingEl.billHistoryBody.innerHTML = billHistory
    .slice(-10)
    .reverse()
    .map(
      (bill) => `
        <tr>
          <td>${bill.invoiceId}</td>
          <td>${bill.customerName}</td>
          <td>${bill.itemCount}</td>
          <td>${formatCurrency(bill.grandTotal)}</td>
          <td>${new Date(bill.date).toLocaleString("en-IN")}</td>
        </tr>
      `
    )
    .join("");
}

// CO3 – Arrays/Objects + Conditions (add item to bill)
function addBillItem() {
  const selectedId = Number.parseInt(billingEl.medicineSelect?.value || "", 10);
  const quantity = Number.parseInt(billingEl.billQty?.value || "", 10);

  if (!Number.isInteger(selectedId) || selectedId <= 0) {
    showMessage("Select a medicine.");
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    showMessage("Enter valid quantity.");
    return;
  }

  const medicine = medicines.find((med) => med.id === selectedId);
  if (!medicine) {
    showMessage("Medicine not found in inventory.");
    return;
  }

  const alreadyInBill = billItems.find((item) => item.id === selectedId);
  const currentQty = alreadyInBill ? alreadyInBill.quantity : 0;
  if (currentQty + quantity > medicine.quantity) {
    showMessage(`Only ${medicine.quantity} unit(s) available for ${medicine.name}.`);
    return;
  }

  if (alreadyInBill) {
    alreadyInBill.quantity += quantity;
    alreadyInBill.total = alreadyInBill.quantity * alreadyInBill.price;
  } else {
    billItems.push({
      id: medicine.id,
      name: medicine.name,
      price: medicine.price,
      quantity,
      total: medicine.price * quantity
    });
  }

  if (billingEl.billQty) {
    billingEl.billQty.value = "";
  }
  showMessage("Item added to current bill.");
  renderBillItems();
}

// CO3 – Arrays update (remove one bill item)
function removeBillItem(id) {
  billItems = billItems.filter((item) => item.id !== id);
  renderBillItems();
  showMessage(`Item removed from bill.`);
}

// CO3 – Arrays reset (clear current bill)
function clearCurrentBill() {
  billItems = [];
  renderBillItems();
  showMessage("Current bill cleared.");
}

// CO3 – Arithmetic + Object updates (complete bill and adjust stock/sold)
function completeBill() {
  const customerName = (billingEl.customerName?.value || "").trim();
  if (!customerName) {
    showMessage("Enter customer name.");
    return;
  }

  if (billItems.length === 0) {
    showMessage("Add at least one item to complete bill.");
    return;
  }

  for (const item of billItems) {
    const med = medicines.find((medicine) => medicine.id === item.id);
    if (!med || med.quantity < item.quantity) {
      showMessage(`Stock changed. Please review item: ${item.name}.`);
      return;
    }
  }

  for (const item of billItems) {
    const med = medicines.find((medicine) => medicine.id === item.id);
    med.quantity -= item.quantity;
    med.sold = (Number.parseInt(med.sold, 10) || 0) + item.quantity;
  }

  const totals = getTotals();
  const invoiceId = `INV-${Date.now()}`;
  billHistory.push({
    invoiceId,
    customerName,
    itemCount: billItems.length,
    subtotal: totals.subtotal,
    gst: totals.gst,
    grandTotal: totals.grandTotal,
    date: new Date().toISOString()
  });

  saveMedicines();
  saveBillHistory();

  billItems = [];
  if (billingEl.customerName) {
    billingEl.customerName.value = "";
  }

  updateMedicineOptions();
  renderBillItems();
  renderBillHistory();
  showMessage(`Bill ${invoiceId} completed.`);
}

// CO4 – Event Handling
function attachEvents() {
  billingEl.addBillItemBtn?.addEventListener("click", addBillItem);
  billingEl.checkoutBtn?.addEventListener("click", completeBill);
  billingEl.clearBillBtn?.addEventListener("click", clearCurrentBill);
}

// CO4 – DOM Initialization
function initRefs() {
  billingEl.customerName = byId("customerName");
  billingEl.medicineSelect = byId("medicineSelect");
  billingEl.billQty = byId("billQty");
  billingEl.addBillItemBtn = byId("addBillItemBtn");
  billingEl.checkoutBtn = byId("checkoutBtn");
  billingEl.clearBillBtn = byId("clearBillBtn");
  billingEl.billTableBody = byId("billTableBody");
  billingEl.billHistoryBody = byId("billHistoryBody");
  billingEl.subtotal = byId("subtotal");
  billingEl.gst = byId("gst");
  billingEl.grandTotal = byId("grandTotal");
  billingEl.billingMessage = byId("billingMessage");
  billingEl.currentUser = byId("currentUser");
}

// CO4 – Billing module bootstrap
(function init() {
  if (document.body?.dataset?.page !== "billing") {
    return;
  }

  initRefs();
  loadData();
  updateMedicineOptions();
  renderBillItems();
  renderBillHistory();
  attachEvents();

  const user = localStorage.getItem(window.AUTH_KEYS?.currentUser || "currentUser");
  if (billingEl.currentUser && user) {
    billingEl.currentUser.textContent = user;
  }
})();

window.removeBillItem = removeBillItem;



