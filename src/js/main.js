const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");

const heading = document.getElementById("current-datetime");
const clock = document.getElementById("country-local-time");

const pageTitle = document.getElementById("page-title");
const pageSubtitle = document.getElementById("page-subtitle");

const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const yearSelect = document.getElementById("global-year");
const exploreBtn = document.getElementById("global-search-btn");

const selectedCountryFlag = document.getElementById("selected-country-flag");
const selectedCountryName = document.getElementById("selected-country-name");
const selectedCityName = document.getElementById("selected-city-name");

const statCountries = document.getElementById("stat-countries");
const statHolidays = document.getElementById("stat-holidays");
const statEvents = document.getElementById("stat-events");

const holidaysContent = document.getElementById("holidays-content");
const eventsContent = document.getElementById("events-content");
const weatherContent = document.getElementById("weather-content");
const longWeekendsContent = document.getElementById("lw-content");
const sunTimesContent = document.getElementById("sun-times-content");

const currencyAmount = document.getElementById("currency-amount");
const currencyFrom = document.getElementById("currency-from");
const currencyTo = document.getElementById("currency-to");
const currencyResult = document.getElementById("currency-result");

const plansContent = document.getElementById("plans-content");

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const clearSelectionBtn = document.getElementById("clear-selection-btn");
const selectedDestination = document.getElementById("selected-destination");
const statSaved = document.getElementById("stat-saved");
const countryInfoSection = document.getElementById(
  "dashboard-country-info-section",
);
const countryInfoContainer = document.getElementById("dashboard-country-info");
const convertBtn = document.getElementById("convert-btn");
const swapCurrenciesBtn = document.getElementById("swap-currencies-btn");
const plansCount = document.getElementById("plans-count");
const clearAllPlansBtn = document.getElementById("clear-all-plans-btn");
const startExploringBtn = document.getElementById("start-exploring-btn");
const planFilters = document.querySelectorAll(".plan-filter");
const filterAllCount = document.getElementById("filter-all-count");
const filterHolidayCount = document.getElementById("filter-holiday-count");
const filterEventCount = document.getElementById("filter-event-count");
const filterLWCount = document.getElementById("filter-lw-count");

const loadingOverlay = document.getElementById("loading-overlay");
const loadingText = document.getElementById("loading-text");

const modalOverlay = document.getElementById("modal-overlay");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalBody = document.getElementById("modal-body");

const toastContainer = document.getElementById("toast-container");

//==============STATE===============

let selectedCountry = "";
let selectedCity = "";
let selectedYear = yearSelect.value;
let coords = null;
let countryTimezone = "UTC";
let rates = {};
let currentBase = "USD";

// ==================== CLOCK ==============================
function displayClock() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;

  let offset = 0;
  if (countryTimezone.includes("+")) {
    offset = parseInt(countryTimezone.split("+")[1]) * 60;
  } else if (countryTimezone.includes("-")) {
    offset = -parseInt(countryTimezone.split("-")[1]) * 60;
  }

  const local = new Date(utc + offset * 60000);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  let h = local.getHours();
  const m = String(local.getMinutes()).padStart(2, "0");
  const s = String(local.getSeconds()).padStart(2, "0");
  const p = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;

  heading.innerText = `${days[local.getDay()]}, ${months[local.getMonth()]} ${local.getDate()}, ${h}:${m} ${p}`;
  clock.innerText = `${h}:${m}:${s} ${p}`;

  setTimeout(displayClock, 1000);
}
displayClock();

// ============ NAVIGATION =================
function switchView(view) {
  views.forEach((v) => v.classList.remove("active"));
  navItems.forEach((n) => n.classList.remove("active"));

  document.getElementById(`${view}-view`)?.classList.add("active");
  document
    .querySelector(`.nav-item[data-view="${view}"]`)
    ?.classList.add("active");
}

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    switchView(item.dataset.view);
    sidebar.classList.remove("open");
    sidebarOverlay.classList.add("hidden");
  });
});

//================== COUNTRIES ======================

async function loadCountries() {
  const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  const list = await res.json();

  countrySelect.innerHTML = `<option value="">Select Country</option>`;
  list.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.countryCode;
    o.textContent = c.name;
    countrySelect.appendChild(o);
  });

  statCountries.innerText = `${list.length}+`;
}

//=============COUNTRY DETAILS================

async function loadCountryDetails(code) {
  const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
  const [country] = await res.json();

  selectedCountry = code;
  selectedCity = country.capital?.[0] || "";
  coords = country.capitalInfo?.latlng || null;
  countryTimezone = country.timezones?.[0] || "UTC";

  citySelect.innerHTML = `<option selected>${selectedCity}</option>`;

  selectedCountryName.innerText = country.name.common;
  selectedCityName.innerText = `• ${selectedCity}`;
  selectedCountryFlag.src = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;

  updateDashboard(country);
  selectedDestination.classList.remove("hidden");

  document.getElementById("map-link").href =
    `https://www.google.com/maps/place/${selectedCity},${country.name.common}`;
}

//================= DASHBOARD ===============

function updateDashboard(country) {
  document.querySelector(".dashboard-country-flag").src = country.flags.png;
  document.querySelector(".dashboard-country-title h3").innerText =
    country.name.common;
  document.querySelector(".official-name").innerText = country.name.official;

  document.querySelector(".region").innerHTML =
    `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion || ""}`;

  const v = document.querySelectorAll(".dashboard-country-detail .value");
  v[0].innerText = country.capital?.[0] || "—";
  v[1].innerText = country.population.toLocaleString();
  v[2].innerText = `${country.area.toLocaleString()} km²`;
  v[3].innerText = country.region;
  v[4].innerText = `${country.idd?.root || ""}${country.idd?.suffixes?.[0] || ""}`;
  v[5].innerText = country.car?.side || "—";
  v[6].innerText = country.startOfWeek || "—";

  const currencyBox = document.querySelector(
    ".dashboard-country-extra:nth-child(1) .extra-tags",
  );

  currencyBox.innerHTML = "";

  if (country.currencies) {
    Object.values(country.currencies).forEach((cur) => {
      currencyBox.innerHTML += `
      <span class="extra-tag">
        ${cur.name} ${cur.symbol ? `(${cur.symbol})` : ""}
      </span>
    `;
    });
  }

  const langBox = document.querySelector(
    ".dashboard-country-extra:nth-child(2) .extra-tags",
  );

  langBox.innerHTML = "";

  if (country.languages) {
    Object.values(country.languages).forEach((lang) => {
      langBox.innerHTML += `
      <span class="extra-tag">${lang}</span>
    `;
    });
  }

  const neighborsBox = document.querySelector(
    ".dashboard-country-extra:nth-child(3) .extra-tags",
  );

  neighborsBox.innerHTML = "";

  if (country.borders && country.borders.length > 0) {
    country.borders.forEach((b) => {
      neighborsBox.innerHTML += `
      <span class="extra-tag border-tag">${b}</span>
    `;
    });
  } else {
    neighborsBox.innerHTML = `<span class="extra-tag">None</span>`;
  }
}

//============HOLIDAYS================

async function loadHolidays() {
  holidaysContent.innerHTML = "";
  const res = await fetch(
    `https://date.nager.at/api/v3/PublicHolidays/${selectedYear}/${selectedCountry}`,
  );
  const list = await res.json();

  statHolidays.innerText = list.length;

  list.forEach((h) => {
    holidaysContent.innerHTML += `
      <div class="holiday-card">
        <h3>${h.name}</h3>
        <p>${h.localName}</p>
        <button class="save-btn" data-type="holiday" data-name="${h.name}" data-date="${h.date}">
          Save
        </button>
      </div>
    `;
  });
}

//==================EVENTS====================
const TM_API_KEY = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";
async function loadEvents() {
  eventsContent.innerHTML = "";
  const res = await fetch(
    `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${TM_API_KEY}&city=${selectedCity}&countryCode=${selectedCountry}`,
  );
  const data = await res.json();

  if (!data._embedded) return;

  statEvents.innerText = data._embedded.events.length;

  data._embedded.events.forEach((e) => {
    eventsContent.innerHTML += `
      <div class="event-card">
        <h3>${e.name}</h3>
        <p>${e.dates.start.localDate}</p>
        <button class="save-btn" data-type="event" data-name="${e.name}" data-date="${e.dates.start.localDate}">
          Save
        </button>
      </div>
    `;
  });
}

//==================WEATHER==================

async function loadWeather() {
  if (!coords) return;
  const [lat, lon] = coords;

  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
  );
  const data = await res.json();

  weatherContent.querySelector(".temp-value").innerText = Math.round(
    data.current_weather.temperature,
  );

  document.querySelectorAll(".weather-city").forEach((el) => {
    el.innerText = selectedCity;
  });

  const today = new Date();
  weatherContent.querySelector(".weather-time").innerText =
    today.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
}

//=============LONG WEEKENDS=================
async function loadLongWeekends() {
  const res = await fetch(
    `https://date.nager.at/api/v3/LongWeekend/${selectedYear}/${selectedCountry}`,
  );
  const list = await res.json();

  const cards = longWeekendsContent.querySelectorAll(".lw-card");

  cards.forEach((card, i) => {
    if (!list[i]) {
      card.style.display = "none";
      return;
    }

    const w = list[i];

    card.querySelector(".lw-dates").innerHTML =
      `<i class="fa-regular fa-calendar"></i> ${w.startDate} - ${w.endDate}`;

    card.querySelector(".lw-badge").innerHTML =
      `<i class="fa-solid fa-calendar-days"></i> ${w.dayCount} Days`;

    card.style.display = "block";
  });
}

//===============SUN TIMES==================

async function loadSunTimes() {
  if (!coords) return;

  const [lat, lon] = coords;
  const today = new Date().toISOString().split("T")[0];

  const res = await fetch(
    `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&date=${today}&formatted=0`,
  );
  const r = (await res.json()).results;
  const cards = sunTimesContent.querySelectorAll(".sun-time-card .time");

  cards[1].innerText = new Date(r.sunrise).toLocaleTimeString();
  cards[3].innerText = new Date(r.sunset).toLocaleTimeString();

  sunTimesContent.querySelector(".sun-location h2").innerHTML =
    `<i class="fa-solid fa-location-dot"></i> ${selectedCity}`;

  const d = new Date();
  sunTimesContent.querySelector(".sun-date-display .date").innerText =
    d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  sunTimesContent.querySelector(".sun-date-display .day").innerText =
    d.toLocaleDateString("en-US", { weekday: "long" });
}

//==============CURRENCY=============
async function loadRates(base = "USD") {
  const res = await fetch(
    `https://v6.exchangerate-api.com/v6/805842951e5953ad31497176/latest/${base}`,
  );
  const data = await res.json();

  rates = data.conversion_rates;
  currentBase = base;
}
function convertCurrency() {
  const amount = parseFloat(currencyAmount.value) || 1;
  const from = currencyFrom.value;
  const to = currencyTo.value;

  if (!rates[from] || !rates[to]) return;

  const amountInBase = amount / rates[from];
  const result = amountInBase * rates[to];

  const amounts = document.querySelectorAll(".amount");
  const codes = document.querySelectorAll(".currency-code");

  amounts[0].innerText = amount.toFixed(2);
  codes[0].innerText = from;

  amounts[1].innerText = result.toFixed(2);
  codes[1].innerText = to;

  document.querySelector(".exchange-rate-info p").innerText =
    `1 ${from} = ${(rates[to] / rates[from]).toFixed(4)} ${to}`;
}
currencyAmount.addEventListener("input", convertCurrency);

currencyFrom.addEventListener("change", () => {
  loadRates(currencyFrom.value).then(convertCurrency);
});

currencyTo.addEventListener("change", convertCurrency);

convertBtn.addEventListener("click", convertCurrency);

swapCurrenciesBtn.addEventListener("click", () => {
  const temp = currencyFrom.value;
  currencyFrom.value = currencyTo.value;
  currencyTo.value = temp;
  loadRates(currencyFrom.value).then(convertCurrency);
});

//==============MY PLANS==================
function getPlans() {
  return JSON.parse(localStorage.getItem("plans")) || [];
}
function savePlan(plan) {
  const p = getPlans();
  p.push(plan);
  localStorage.setItem("plans", JSON.stringify(p));
  renderPlans();
}
function renderPlans() {
  plansContent.innerHTML = "";
  getPlans().forEach((p, i) => {
    plansContent.innerHTML += `
      <div class="plan-card">
        <strong>${p.name}</strong>
        <span>${p.date}</span>
        <button onclick="deletePlan(${i})">Delete</button>
      </div>
    `;
  });
}
function deletePlan(i) {
  const p = getPlans();
  p.splice(i, 1);
  localStorage.setItem("plans", JSON.stringify(p));
  renderPlans();
}

document.body.addEventListener("click", (e) => {
  if (e.target.classList.contains("save-btn")) {
    savePlan({
      type: e.target.dataset.type,
      name: e.target.dataset.name,
      date: e.target.dataset.date,
    });
  }
});

// ============EXPLORE===============

exploreBtn.addEventListener("click", async () => {
  const code = countrySelect.value;
  selectedYear = yearSelect.value;
  if (!code) return alert("Select country first");

  await loadCountryDetails(code);
  loadHolidays();
  loadEvents();
  loadWeather();
  loadLongWeekends();
  loadSunTimes();
});

// ========== INIT ==========

document.addEventListener("DOMContentLoaded", () => {
  loadCountries();
  switchView("dashboard");
  loadRates("USD");
});

// =========== mobile==========
function toggleSidebar() {
  sidebar.classList.toggle("open");
  sidebarOverlay.classList.toggle("hidden");
}
mobileMenuBtn.addEventListener("click", toggleSidebar);
sidebarOverlay.addEventListener("click", toggleSidebar);
