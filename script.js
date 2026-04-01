
const COUNTRY_API = "https://restcountries.com/v3.1/all?fields=name,capital,population,flags,region";
const WEATHER_API_KEY = "3a86610487cbb3b5ee2e47e2dc56d605";

const container = document.getElementById("countries");
const loader = document.getElementById("loader");
const searchInput = document.getElementById("search");

let countriesData = [];
const weatherCache = {}; 


document.addEventListener("DOMContentLoaded", () => {
  fetchCountries();
  setupSearch();
});


async function fetchCountries() {
  try {
    showLoader();

    const res = await fetch(COUNTRY_API);
    if (!res.ok) throw new Error("Failed to fetch countries");

    const data = await res.json();

    countriesData = data;
    displayCountries(data);

  } catch (error) {
    console.error(error);
    showError("Error loading countries");
  } finally {
    hideLoader();
  }
}


async function getWeather(city) {
  if (weatherCache[city]) {
    return weatherCache[city];
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`
    );

    if (!res.ok) return { temp: "N/A", condition: "" };

    const data = await res.json();

    const result = {
      temp: data.main?.temp ?? "N/A",
      condition: data.weather?.[0]?.main || ""
    };

    weatherCache[city] = result;

    return result;

  } catch {
    return { temp: "N/A", condition: "" };
  }
}


async function displayCountries(countries) {
  container.innerHTML = "";

  if (countries.length === 0) {
    container.innerHTML = "<h2 style='text-align:center'>No countries found 🌍</h2>";
    return;
  }

  try {
    showLoader();

    const limitedCountries = countries.slice(0, 15);

    const cards = await Promise.all(
      limitedCountries.map(async (country) => {

        const name = country.name.common;
        const capital = country.capital?.[0] || "N/A";
        const population = country.population?.toLocaleString() || "N/A";
        const flag = country.flags?.png || "https://via.placeholder.com/150";

        let temp = "N/A";
        let condition = "";

        if (capital !== "N/A") {
          const weather = await getWeather(capital);
          temp = weather.temp;
          condition = weather.condition;
        }

        return `
          <div class="card">
            <img src="${flag}" alt="${name}" />
            <h3>${name}</h3>
            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Population:</strong> ${population}</p>
            <p><strong>Temperature:</strong> ${temp}°C ${condition}</p>
          </div>
        `;
      })
    );

    container.innerHTML = cards.join("");

  } catch (error) {
    console.error(error);
    showError("Error displaying countries");
  } finally {
    hideLoader();
  }
}



function debounce(func, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}

function setupSearch() {
  const handleSearch = debounce((e) => {
    const value = e.target.value.toLowerCase();

    const filtered = countriesData.filter(country =>
      country.name.common.toLowerCase().includes(value)
    );

    displayCountries(filtered);
  }, 400);

  searchInput.addEventListener("input", handleSearch);
}


function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}


function showError(message) {
  container.innerHTML = `<p style="text-align:center;">${message}</p>`;
}