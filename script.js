const medicineForm = document.getElementById("medicineForm");
const inventoryTable = document.getElementById("inventoryTable");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

let medicines = JSON.parse(localStorage.getItem("medicines")) || [];

// Save to Local Storage
function saveMedicines() {
  localStorage.setItem("medicines", JSON.stringify(medicines));
}

// Get Medicine Status
function getMedicineStatus(quantity, expiry) {
  const today = new Date();
  const expiryDate = new Date(expiry);

  if (expiryDate < today) {
    return { text: "Expired", className: "status-expired" };
  } else if (quantity <= 10) {
    return { text: "Low Stock", className: "status-low" };
  } else {
    return { text: "Available", className: "status-good" };
  }
}

// Render Medicines
function renderMedicines() {
  inventoryTable.innerHTML = "";

  const searchValue = searchInput.value.toLowerCase();
  const selectedCategory = filterCategory.value;

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch = medicine.name.toLowerCase().includes(searchValue);
    const matchesCategory = selectedCategory === "All" || medicine.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  filteredMedicines.forEach((medicine, index) => {
    const status = getMedicineStatus(medicine.quantity, medicine.expiry);

    inventoryTable.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${medicine.name}</td>
        <td>${medicine.category}</td>
        <td>${medicine.quantity}</td>
        <td>₱${parseFloat(medicine.price).toFixed(2)}</td>
        <td>${medicine.expiry}</td>
        <td><span class="badge-status ${status.className}">${status.text}</span></td>
        <td>
          <button class="btn-action btn-delete" onclick="deleteMedicine(${medicine.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });

  updateSummary();
}

// Update Summary Cards
function updateSummary() {
  document.getElementById("totalMedicines").textContent = medicines.length;

  const lowStock = medicines.filter(m => m.quantity <= 10 && new Date(m.expiry) >= new Date()).length;
  const expired = medicines.filter(m => new Date(m.expiry) < new Date()).length;

  document.getElementById("lowStockCount").textContent = lowStock;
  document.getElementById("expiredCount").textContent = expired;
}

// Add Medicine
medicineForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("medicineName").value.trim();
  const category = document.getElementById("medicineCategory").value;
  const quantity = parseInt(document.getElementById("medicineQuantity").value);
  const price = parseFloat(document.getElementById("medicinePrice").value);
  const expiry = document.getElementById("medicineExpiry").value;

  const newMedicine = {
    id: Date.now(),
    name,
    category,
    quantity,
    price,
    expiry
  };

  medicines.push(newMedicine);
  saveMedicines();
  renderMedicines();
  medicineForm.reset();
});

// Delete Medicine
function deleteMedicine(id) {
  if (confirm("Are you sure you want to delete this medicine?")) {
    medicines = medicines.filter(medicine => medicine.id !== id);
    saveMedicines();
    renderMedicines();
  }
}

// Search & Filter
searchInput.addEventListener("input", renderMedicines);
filterCategory.addEventListener("change", renderMedicines);

// Initial Render
renderMedicines();