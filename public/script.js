const fmt = (d) => new Date(d).toLocaleString();

async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (!res.ok) return;
  const r = await res.json();
  document.getElementById("temp").textContent = r.temperature;
  document.getElementById("hum").textContent = r.humidity;
  document.getElementById("time").textContent = fmt(r.timestamp);
}

async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const readings = await res.json();
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = "";
  readings.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td>`;
    tbody.appendChild(tr);
  });
}

async function refresh() {
  await Promise.all([loadCurrent(), loadLast24()]);
}

document.getElementById("fetchBtn").addEventListener("click", async () => {
  const btn = document.getElementById("fetchBtn");
  const status = document.getElementById("status");
  btn.disabled = true;
  status.textContent = "Collecte en cours...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) {
  const d = await res.json().catch(() => ({}));
  throw new Error(d.error || "Erreur serveur");
}
    status.textContent = "Nouvelle mesure enregistrée ✔";
    await refresh();
  } catch (e) {
    status.textContent = "Échec : " + e.message;
  } finally {
    btn.disabled = false;
  }
});

refresh();
