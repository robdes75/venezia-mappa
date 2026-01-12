// ================= CONFIG =================
// ================= LINGUA AUTOMATICA =================
const linguaBrowser = navigator.language.slice(0, 2).toUpperCase();

let LINGUA = "IT";
if (["IT", "EN", "FR"].includes(linguaBrowser)) {
  LINGUA = linguaBrowser;
}


// ================= MAPPA =================
const map = L.map("map").setView([45.4371, 12.3326], 14);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap"
}).addTo(map);

// ================= GEOLOCALIZZAZIONE =================
let userMarker = null;

map.locate({ watch: true, enableHighAccuracy: true });

map.on("locationfound", e => {
  if (!userMarker) {
    userMarker = L.circleMarker(e.latlng, {
      radius: 6,
      color: "blue",
      fillColor: "blue",
      fillOpacity: 0.8
    }).bindPopup("La tua posizione").addTo(map);
  } else {
    userMarker.setLatLng(e.latlng);
  }
});

// ================= LAYER =================
const layerVie = L.layerGroup();
const layerCuriosita = L.layerGroup();
const layerAppunti = L.layerGroup().addTo(map);

// ================= FUNZIONE TESTO =================
function testo(r) {
  return (
    r[`DESCRIZIONE_${LINGUA}`] ||
    r.DESCRIZIONE_IT ||
    ""
  );
}

// ================= CSV =================
Papa.parse("dati.csv", {
  download: true,
  header: true,
  delimiter: ";",
  skipEmptyLines: true,

  complete: function (results) {
    results.data.forEach(r => {
      const lat = parseFloat(r.LAT);
      const lon = parseFloat(r.LON);
      if (isNaN(lat) || isNaN(lon)) return;

      const tipo = (r.TIPO || "").toUpperCase();
      const descrizione = testo(r);

      if (tipo === "VIA") {
        L.circleMarker([lat, lon], {
          radius: 3.5,
          color: "red",
          fillColor: "red",
          fillOpacity: 1
        })
          .bindPopup(`<b>${r.NOME}</b><br>${descrizione}`)
          .addTo(layerVie);
      }

      if (tipo === "CURIOSITA") {
        L.circleMarker([lat, lon], {
          radius: 3.5,
          color: "blue",
          fillColor: "blue",
          fillOpacity: 1
        })
          .bindPopup(`<b>${r.NOME}</b><br>${descrizione}`)
          .addTo(layerCuriosita);
      }
    });

    aggiornaVisibilitaMarker();
  }
});

// ================= ZOOM =================
function aggiornaVisibilitaMarker() {
  if (map.getZoom() >= 18) {
    map.addLayer(layerVie);
    map.addLayer(layerCuriosita);
  } else {
    map.removeLayer(layerVie);
    map.removeLayer(layerCuriosita);
  }
}

map.on("zoomend", aggiornaVisibilitaMarker);

// ================= APPUNTI =================
map.on("contextmenu", e => {
  const nome = prompt("Nome del punto:");
  if (!nome) return;

  const descrizione = prompt("Descrizione:");
  if (!descrizione) return;

  L.circleMarker(e.latlng, {
    radius: 4,
    color: "#0066ff",
    fillColor: "#0066ff",
    fillOpacity: 1
  })
    .bindPopup(
      `<b>${nome}</b><br>${descrizione}<br><small>
      ${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}
      </small>`
    )
    .addTo(layerAppunti);
});

// ================= CHIUSURA =================
document.getElementById("closeBtn").addEventListener("click", () => {
  document.body.innerHTML = "";
});
