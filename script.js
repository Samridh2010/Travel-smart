const COUNTRY_API = "https://restcountries.com/v3.1/all?fields=name,capital,population,flags,region";
const WEATHER_API_KEY = "3a86610487cbb3b5ee2e47e2dc56d605";

const container = document.getElementById("countries");
const loader = document.getElementById("loader");
const searchInput = document.getElementById("search");
const regionFilter = document.getElementById("regionFilter");
const sortSelect = document.getElementById("sort");
const themeToggle = document.getElementById("themeToggle");

let countriesData = [];
const weatherCache = {};

// INIT
document.addEventListener("DOMContentLoaded", () => {
  fetchCountries();
  setupEvents();
  loadTheme();
});

// NAVIGATION
function goToFavorites() {
  window.location.href = "favorites.html";
}

// FETCH COUNTRIES
async function fetchCountries() {
  try {
    showLoader();

    const res = await fetch(COUNTRY_API);
    const data = await res.json();

    countriesData = data;
    applyFilters();

  } catch {
    showError("Error loading countries");
  } finally {
    hideLoader();
  }
}

// WEATHER
async function getWeather(city) {
  if (weatherCache[city]) return weatherCache[city];

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`
    );

    const data = await res.json();
    const result = { temp: data.main?.temp ?? "N/A" };

    weatherCache[city] = result;
    return result;

  } catch {
    return { temp: "N/A" };
  }
}

// DISPLAY COUNTRIES
async function displayCountries(data) {
  container.innerHTML = "";

  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  for (let c of data.slice(0, 15)) {
    const card = document.createElement("div");
    card.className = "card";

    const name = c.name.common;
    const capital = c.capital?.[0] || "N/A";
    const pop = c.population.toLocaleString();
    const flag = c.flags?.png;
    const region = c.region;

    let temp = "N/A";
    if (capital !== "N/A") {
      const w = await getWeather(capital);
      temp = w.temp;
    }

    const isFav = favorites.includes(name);

    card.innerHTML = `
      <img src="${flag}">
      <h3>${name}</h3>
      <p>Region: ${region}</p>
      <p>Population: ${pop}</p>
      <p>Temp: ${temp}°C</p>
      <span class="favorite">${isFav ? "❤️" : "🤍"}</span>
    `;

    card.querySelector(".favorite").addEventListener("click", () => {
      toggleFavorite(name);
    });

    container.appendChild(card);
  }
}

// FAVORITES
function toggleFavorite(name) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  if (favorites.includes(name)) {
    favorites = favorites.filter(f => f !== name);
  } else {
    favorites.push(name);
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
  applyFilters();
}

// EVENTS
function setupEvents() {
  searchInput.addEventListener("input", applyFilters);
  regionFilter.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  themeToggle.addEventListener("click", toggleTheme);
}

// FILTER + SORT
function applyFilters() {
  let data = [...countriesData];

  const search = searchInput.value.toLowerCase();
  const region = regionFilter.value;
  const sort = sortSelect.value;

  data = data.filter(c =>
    c.name.common.toLowerCase().includes(search)
  );

  if (region) data = data.filter(c => c.region === region);

  if (sort === "asc") data.sort((a,b)=>a.population-b.population);
  if (sort === "desc") data.sort((a,b)=>b.population-a.population);

  displayCountries(data);
}

// DARK MODE
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark"));
}

function loadTheme() {
  const saved = localStorage.getItem("theme") === "true";
  if (saved) document.body.classList.add("dark");
}

// UTIL
function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}

function showError(msg) {
  container.innerHTML = `<p>${msg}</p>`;
}