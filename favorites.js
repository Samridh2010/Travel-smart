const container = document.getElementById("favoritesContainer");
const themeToggle = document.getElementById("themeToggle");

// NAVIGATION
function goBack() {
  window.location.href = "index.html";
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

// LOAD FAVORITES
const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const API = "https://restcountries.com/v3.1/all?fields=name,flags,region,population";

document.addEventListener("DOMContentLoaded", () => {
  loadFavorites();
  loadTheme();
});

// EVENT
themeToggle.addEventListener("click", toggleTheme);

async function loadFavorites() {
  try {
    const res = await fetch(API);
    const data = await res.json();

    const favCountries = data.filter(c =>
      favorites.includes(c.name.common)
    );

    displayFavorites(favCountries);

  } catch {
    container.innerHTML = "<p>Error loading favorites</p>";
  }
}

// DISPLAY
function displayFavorites(data) {
  if (data.length === 0) {
    container.innerHTML = "<p style='text-align:center'>No favorites yet</p>";
    return;
  }

  container.innerHTML = "";

  data.forEach(c => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${c.flags.png}">
      <h3>${c.name.common}</h3>
      <p>Region: ${c.region}</p>
      <p>Population: ${c.population.toLocaleString()}</p>
    `;

    container.appendChild(card);
  });
}