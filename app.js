// Get patient ID
const params = new URLSearchParams(window.location.search);
const patientID = params.get("patient");

if (!patientID) {
  document.body.innerHTML = "❌ Invalid QR Code";
  throw new Error("No patient ID");
}

document.getElementById("patientID").innerText =
  "Patient ID: " + patientID;

// Firebase RTDB (REGIONAL)
const firebaseURL =
`https://qr-healthsense-fa349-default-rtdb.asia-southeast1.firebasedatabase.app/patients/${patientID}.json`;

// DOM elements
const tempEl = document.getElementById("temp");
const bpmEl = document.getElementById("bpm");
const alertEl = document.getElementById("alert");

const nameEl = document.getElementById("pname");
const ageEl = document.getElementById("page");
const genderEl = document.getElementById("pgender");
const bloodEl = document.getElementById("pblood");

// Chart setup
const labels = [];
const hrData = [];
const tempData = [];

const hrChart = new Chart(document.getElementById("hrChart"), {
  type: "line",
  data: {
    labels,
    datasets: [{
      label: "Heart Rate (BPM)",
      data: hrData,
      borderColor: "red",
      tension: 0.3
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false
  }
});

const tempChart = new Chart(document.getElementById("tempChart"), {
  type: "line",
  data: {
    labels,
    datasets: [{
      label: "Temperature (°C)",
      data: tempData,
      borderColor: "orange",
      tension: 0.3
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false
  }
});

async function fetchData() {
  const res = await fetch(firebaseURL);
  const data = await res.json();
  if (!data) return;

  // Profile
  if (data.profile) {
    nameEl.innerText = data.profile.name ?? "--";
    ageEl.innerText = data.profile.age ?? "--";
    genderEl.innerText = data.profile.gender ?? "--";
    bloodEl.innerText = data.profile.bloodGroup ?? "--";
  }

  // Vitals
  if (data.vitals) {
    tempEl.innerText = data.vitals.temperature + " °C";
    bpmEl.innerText = data.vitals.heartRate + " BPM";

    if (data.vitals.alert === 1) {
      alertEl.innerText = "ALERT";
      alertEl.className = "danger";
    } else {
      alertEl.innerText = "Normal";
      alertEl.className = "normal";
    }

    // Update charts
    const time = new Date().toLocaleTimeString();
    labels.push(time);
    hrData.push(data.vitals.heartRate);
    tempData.push(data.vitals.temperature);

    if (labels.length > 10) {
      labels.shift();
      hrData.shift();
      tempData.shift();
    }

    hrChart.update();
    tempChart.update();
  }
}

setInterval(fetchData, 1000);
