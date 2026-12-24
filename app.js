const STORAGE_KEY = "christmas_party_2026_data_v1";

const INITIAL_DATA = {
  eventTime: "To be shortlisted",
  contributions: [
    { name: "Lincoln Brown", pledged: 150.0, paid: 150.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "Greden Neal", pledged: 50.0, paid: 50.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "Rhoda Kamara", pledged: 10.0, paid: 10.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "J.C. Hayes", pledged: 100.0, paid: 100.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "Trokon Wayne", pledged: 100.0, paid: 100.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "Uconjay Wayne", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Pending" },
    { name: "Papoo Wayne", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Pending" },
    { name: "Frances", pledged: 10.0, paid: 10.0, method: "Recorded", date: "2026-12-24", status: "Paid" },
    { name: "Mame Wayne", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Pending" },
    { name: "Love Hayes", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Pending" },
    { name: "Children", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Cover Up" },
    { name: "Ruth Jimmy", pledged: 0.0, paid: 0.0, method: "—", date: "—", status: "Pending" }
  ],
  expenses: []
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse saved state", e);
    }
  }
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function formatUSD(num) {
  return "$" + Number(num || 0).toFixed(2);
}

function computeStatus(pledged, paid, existingStatus) {
  if (existingStatus === "Cover Up" && pledged === 0 && paid === 0) return "Cover Up";
  if (paid > 0 && paid >= pledged) return "Paid";
  if (paid > 0 && paid < pledged) return "Partial";
  return "Pending";
}

function badgeClass(status) {
  if (status === "Cover Up") return "Cover";
  return status;
}

function render() {
  const eventTimeEl = document.getElementById("eventTimeDisplay");
  if (eventTimeEl) eventTimeEl.textContent = state.eventTime;

  const totalPledged = state.contributions.reduce((sum, c) => sum + Number(c.pledged), 0);
  const totalCollected = state.contributions.reduce((sum, c) => sum + Number(c.paid), 0);
  const totalSpent = state.expenses.reduce((sum, e) => sum + Number(e.cost), 0);
  const remaining = totalCollected - totalSpent;

  document.getElementById("totalPledged").textContent = formatUSD(totalPledged);
  document.getElementById("totalCollected").textContent = formatUSD(totalCollected);
  document.getElementById("totalSpent").textContent = formatUSD(totalSpent);
  document.getElementById("remainingBalance").textContent = formatUSD(remaining);

  const contribBody = document.getElementById("contributionsBody");
  const memberList = document.getElementById("memberList");
  contribBody.innerHTML = "";
  if (memberList) memberList.innerHTML = "";

  state.contributions.forEach((c) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${c.name}</td>
      <td>${formatUSD(c.pledged)}</td>
      <td>${formatUSD(c.paid)}</td>
      <td>${c.method}</td>
      <td>${c.date}</td>
      <td><span class="badge ${badgeClass(c.status)}">${c.status}</span></td>
    `;
    contribBody.appendChild(tr);

    if (memberList) {
      const opt = document.createElement("option");
      opt.value = c.name;
      memberList.appendChild(opt);
    }
  });

  const expBody = document.getElementById("expensesBody");
  expBody.innerHTML = "";
  state.expenses.forEach((e) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.item}</td>
      <td>${e.category}</td>
      <td>${formatUSD(e.cost)}</td>
      <td>${e.date}</td>
    `;
    expBody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const contributionForm = document.getElementById("contributionForm");
  if (contributionForm) {
    contributionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("memberName").value.trim();
      const pledged = parseFloat(document.getElementById("pledgedAmount").value) || 0;
      const paid = parseFloat(document.getElementById("paidAmount").value) || 0;
      const method = document.getElementById("paymentMethod").value;

      if (!name) return;

      const existing = state.contributions.find(
        (c) => c.name.toLowerCase() === name.toLowerCase()
      );

      const status = computeStatus(pledged, paid, existing ? existing.status : null);
      const dateStr = paid > 0 ? todayISO() : "—";
      const methodStr = paid > 0 ? method : "—";

      if (existing) {
        existing.pledged = pledged;
        existing.paid = paid;
        existing.method = methodStr;
        existing.date = dateStr;
        existing.status = status;
      } else {
        state.contributions.push({
          name,
          pledged,
          paid,
          method: methodStr,
          date: dateStr,
          status
        });
      }

      saveState();
      render();
      e.target.reset();
    });
  }

  const expenseForm = document.getElementById("expenseForm");
  if (expenseForm) {
    expenseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const item = document.getElementById("expenseItem").value.trim();
      const category = document.getElementById("expenseCategory").value;
      const cost = parseFloat(document.getElementById("expenseCost").value) || 0;

      if (!item || cost <= 0) return;

      state.expenses.push({
        item,
        category,
        cost,
        date: todayISO()
      });

      saveState();
      render();
      e.target.reset();
    });
  }

  const updateTimeBtn = document.getElementById("updateTimeBtn");
  if (updateTimeBtn) {
    updateTimeBtn.addEventListener("click", () => {
      const val = document.getElementById("eventTimeInput").value.trim();
      if (!val) return;
      state.eventTime = val;
      saveState();
      render();
      document.getElementById("eventTimeInput").value = "";
    });
  }

  const whatsappBtn = document.getElementById("whatsappBtn");
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      const totalPledged = state.contributions.reduce((s, c) => s + Number(c.pledged), 0);
      const totalCollected = state.contributions.reduce((s, c) => s + Number(c.paid), 0);
      const totalSpent = state.expenses.reduce((s, e) => s + Number(e.cost), 0);
      const balance = totalCollected - totalSpent;

      let lines = [
        "*🎄 FAMILY LIVE CHRISTMAS PARTY 2026 🎄*",
        "📍 Neal's Compound, Dixville, Montserrado County",
        `📅 Dec 26, 2026 | ⏰ ${state.eventTime}`,
        "📲 MoMo: 0772747012",
        "",
        `*Pledged:* ${formatUSD(totalPledged)} | *Collected:* ${formatUSD(totalCollected)}`,
        `*Spent:* ${formatUSD(totalSpent)} | *Balance:* ${formatUSD(balance)}`,
        "",
        "*Contributions:*"
      ];

      state.contributions.forEach((c) => {
        const icon = c.status === "Paid" ? "✅" : c.status === "Partial" ? "🟡" : c.status === "Cover Up" ? "🛡️" : "⏳";
        lines.push(`${icon} ${c.name}: Paid ${formatUSD(c.paid)} / ${formatUSD(c.pledged)} (${c.status})`);
      });

      if (state.expenses.length > 0) {
        lines.push("", "*Expenses:*");
        state.expenses.forEach((e) => {
          lines.push(`• ${e.item} (${e.category}): ${formatUSD(e.cost)}`);
        });
      }

      const box = document.getElementById("summaryBox");
      box.value = lines.join("\n");
      box.select();
    });
  }

  const downloadCsvBtn = document.getElementById("downloadCsvBtn");
  if (downloadCsvBtn) {
    downloadCsvBtn.addEventListener("click", () => {
      const headers = ["Name,Pledged_USD,Paid_USD,Method,Date_Paid,Status,Venue,Event_Date,Event_Time,Mobile_Money"];
      const rows = state.contributions.map((c) => {
        const safeTime = state.eventTime.includes(",") ? `"${state.eventTime}"` : state.eventTime;
        return [
          c.name,
          Number(c.pledged).toFixed(1),
          Number(c.paid).toFixed(1),
          c.method,
          c.date,
          c.status,
          `"Neal's Compound, Dixville, Montserrado County, Liberia"`,
          `"December 26, 2026"`,
          safeTime,
          "0772747012"
        ].join(",");
      });

      const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "christmas_party_2026_contributions.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Reset all contributions, expenses, and event time back to the initial records?")) {
        state = JSON.parse(JSON.stringify(INITIAL_DATA));
        saveState();
        render();
        document.getElementById("summaryBox").value = "";
      }
    });
  }

  render();
});
