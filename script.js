

const API_KEY = "99c24c13172fedb7e37ad55c4b3d62e4";





const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const errorMsg = document.getElementById("errorMsg");
const loader = document.getElementById("loader");
const forecastSection = document.getElementById("forecastSection");
const forecastList = document.getElementById("forecastList");
const favoritesList = document.getElementById("favoritesList");
const favoriteBtn = document.getElementById("favoriteBtn");
const themeBtn = document.getElementById("themeBtn");
const suggestions = document.getElementById("suggestions");

let currentCity = "";
let debounceTimer;




async function getWeather(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    const data = await response.json();

    return {

        city: data.name,

        temp: Math.round(data.main.temp),

        feelsLike: Math.round(data.main.feels_like),

        description: data.weather[0].description,

        humidity: data.main.humidity,

        windSpeed: data.wind.speed,

        icon: data.weather[0].icon

    };

}




async function getForecast(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load forecast.");
    }

    const data = await response.json();

    return data.list;

}




function displayWeather(data) {

    currentCity = data.city;

    document.getElementById("cityName").textContent = data.city;

    document.getElementById("temperature").textContent =
        data.temp + "°C";

    document.getElementById("description").textContent =
        data.description;

    document.getElementById("feelsLike").textContent =
        data.feelsLike + "°C";

    document.getElementById("humidity").textContent =
        data.humidity + "%";

    document.getElementById("windSpeed").textContent =
        data.windSpeed + " m/s";

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${data.icon}@2x.png`;

    weatherCard.style.display = "block";

    favoriteBtn.textContent = isFavorite(data.city)
        ? "❤️ Remove from Favorites"
        : "❤️ Add to Favorites";

}




function displayForecast(data) {

    forecastList.innerHTML = "";

    const days = {};

    data.forEach(function(item) {

        const date = item.dt_txt.split(" ")[0];

        if (!days[date]) {
            days[date] = [];
        }

        days[date].push(item);

    });

    const dates = Object.keys(days).slice(0, 5);

    dates.forEach(function(date) {

        const dayData = days[date];

        let selected = dayData[0];

        dayData.forEach(function(item) {

            if (
                Math.abs(
                    Number(item.dt_txt.split(" ")[1].substring(0, 2)) - 12
                ) <
                Math.abs(
                    Number(selected.dt_txt.split(" ")[1].substring(0, 2)) - 12
                )
            ) {
                selected = item;
            }

        });

        const day = new Date(date + "T00:00:00");

        const dayName = day.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = selected.weather[0].icon;

        const temp = Math.round(selected.main.temp);

        const description = selected.weather[0].description;

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>

            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="Weather icon"
            >

            <h3>${temp}°C</h3>

            <p>${description}</p>
        `;

        forecastList.appendChild(card);

    });

    forecastSection.style.display = "block";

}




async function searchWeather(city) {

    if (!city || !city.trim()) {

        showError("Please enter a city name.");

        return;

    }

    if (API_KEY === "YOUR_API_KEY_HERE") {

        showError("Please add your OpenWeatherMap API key in script.js.");

        return;

    }

    loader.style.display = "block";

    weatherCard.style.display = "none";

    forecastSection.style.display = "none";

    errorMsg.style.display = "none";

    suggestions.innerHTML = "";

    try {

        const weatherData = await getWeather(city);

        const forecastData = await getForecast(weatherData.city);

        displayWeather(weatherData);

        displayForecast(forecastData);

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        loader.style.display = "none";

    }

}




function showError(message) {

    errorMsg.textContent = message;

    errorMsg.style.display = "block";

}




function getFavorites() {

    return JSON.parse(localStorage.getItem("favorites")) || [];

}


function isFavorite(city) {

    return getFavorites().some(function(item) {

        return item.toLowerCase() === city.toLowerCase();

    });

}



function addFavorite(city) {

    let favorites = getFavorites();

    if (isFavorite(city)) {

        removeFavorite(city);

        return;

    }

    favorites.push(city);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    loadFavorites();

    favoriteBtn.textContent = "❤️ Remove from Favorites";

}




function removeFavorite(city) {

    let favorites = getFavorites();

    favorites = favorites.filter(function(item) {

        return item.toLowerCase() !== city.toLowerCase();

    });

    localStorage.setItem("favorites", JSON.stringify(favorites));

    loadFavorites();

    if (currentCity.toLowerCase() === city.toLowerCase()) {

        favoriteBtn.textContent = "❤️ Add to Favorites";

    }

}




function loadFavorites() {

    const favorites = getFavorites();

    favoritesList.innerHTML = "";

    if (favorites.length === 0) {

        favoritesList.textContent = "No favorite cities added yet.";

        return;

    }

    favorites.forEach(function(city) {

        const item = document.createElement("div");

        item.className = "favorite-item";

        const name = document.createElement("span");

        name.textContent = city;

        const removeBtn = document.createElement("button");

        removeBtn.textContent = "✖";

        removeBtn.className = "remove-btn";

        name.addEventListener("click", function() {

            searchWeather(city);

        });

        removeBtn.addEventListener("click", function() {

            removeFavorite(city);

        });

        item.appendChild(name);

        item.appendChild(removeBtn);

        favoritesList.appendChild(item);

    });

}




async function getSuggestions(city) {

    if (!city || city.trim().length < 2) {

        suggestions.innerHTML = "";

        return;

    }

    if (API_KEY === "YOUR_API_KEY_HERE") {
        return;
    }

    try {

        const url =
            `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`;

        const response = await fetch(url);

        if (!response.ok) {
            return;
        }

        const data = await response.json();

        suggestions.innerHTML = "";

        data.forEach(function(item) {

            const suggestion = document.createElement("div");

            suggestion.className = "suggestion-item";

            suggestion.textContent =
                item.name + ", " + (item.state || item.country);

            suggestion.addEventListener("click", function() {

                cityInput.value = item.name;

                suggestions.innerHTML = "";

                searchWeather(item.name);

            });

            suggestions.appendChild(suggestion);

        });

    }

    catch (error) {

        suggestions.innerHTML = "";

    }

}




function debounceSearch() {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(function() {

        getSuggestions(cityInput.value);

    }, 500);

}




themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀ Light Mode";

        localStorage.setItem("theme", "dark");

    }

    else {

        themeBtn.textContent = "🌙 Dark Mode";

        localStorage.setItem("theme", "light");

    }

});




function loadTheme() {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark");

        themeBtn.textContent = "☀ Light Mode";

    }

}




searchBtn.addEventListener("click", function() {

    searchWeather(cityInput.value);

});


cityInput.addEventListener("input", debounceSearch);


cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        searchWeather(cityInput.value);

    }

});


favoriteBtn.addEventListener("click", function() {

    if (currentCity) {

        addFavorite(currentCity);

    }

});


document.addEventListener("click", function(event) {

    if (
        !cityInput.contains(event.target) &&
        !suggestions.contains(event.target)
    ) {

        suggestions.innerHTML = "";

    }

});




document.addEventListener("DOMContentLoaded", function() {

    loadFavorites();

    loadTheme();

});



    
        




