const API_KEY = ''; // Replace with your OpenWeatherMap API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

let weather = {
    temperature: { value: 0, unit: 'celsius' },
    description: '',
    iconId: '',
    city: '',
    country: '',
    humidity: 0,
    windSpeed: 0,
    feelsLike: 0,
    pressure: 0,
    visibility: 0
};

const elements = {
    loading: document.getElementById('loading'),
    icon: document.getElementById('weather-icon'),
    temp: document.getElementById('temp-value'),
    desc: document.getElementById('weather-desc'),
    location: document.getElementById('location-text'),
    humidity: document.getElementById('humidity'),
    wind: document.getElementById('wind-speed'),
    feelsLike: document.getElementById('feels-like'),
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-btn'),
    notification: document.getElementById('notification'),
    notifText: document.getElementById('notif-text')
};

function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(onPositionSuccess, onPositionError);
    } else {
        showNotification('Geolocation is not supported by this browser');
    }
}

function onPositionSuccess(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    fetchWeatherByCoords(lat, lon);
    fetchForecastByCoords(lat, lon);
}

function onPositionError(error) {
    switch (error.code) {
        case error.PERMISSION_DENIED:
            showNotification('Location access denied. Search for a city instead.');
            break;
        case error.POSITION_UNAVAILABLE:
            showNotification('Location information unavailable');
            break;
        default:
            showNotification('Could not get your location');
    }
}

async function fetchWeatherByCoords(lat, lon) {
    elements.loading.classList.add('active');
    try {
        const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Weather data not found');
        const data = await response.json();
        updateWeatherData(data);
        displayWeather();
    } catch (err) {
        showNotification('Failed to fetch weather data');
    } finally {
        elements.loading.classList.remove('active');
    }
}

async function fetchWeatherByCity(city) {
    elements.loading.classList.add('active');
    try {
        const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('City not found');
        const data = await response.json();
        updateWeatherData(data);
        displayWeather();
        fetchForecastByCity(city);
        addToRecent(city);
    } catch (err) {
        showNotification('City not found. Please try again.');
    } finally {
        elements.loading.classList.remove('active');
    }
}

function updateWeatherData(data) {
    weather.temperature.value = Math.round(data.main.temp);
    weather.description = data.weather[0].description;
    weather.iconId = data.weather[0].icon;
    weather.city = data.name;
    weather.country = data.sys.country;
    weather.humidity = data.main.humidity;
    weather.windSpeed = Math.round(data.wind.speed * 3.6);
    weather.windDeg = data.wind.deg || 0;
    weather.feelsLike = Math.round(data.main.feels_like);
    weather.pressure = data.main.pressure;
    weather.visibility = Math.round((data.visibility || 0) / 1000);
}

function displayWeather() {
    elements.icon.src = `icons/${weather.iconId || '01d'}.png`;
    elements.temp.innerHTML = `${weather.temperature.value}&deg;C`;
    elements.desc.textContent = weather.description;
    elements.location.textContent = `${weather.city}, ${weather.country}`;
    elements.humidity.textContent = `${weather.humidity}%`;
    elements.wind.textContent = `${weather.windSpeed} km/h`;
    elements.feelsLike.innerHTML = `${weather.feelsLike}&deg;`;
    document.getElementById('pressure').textContent = `${weather.pressure} hPa`;
    document.getElementById('visibility').textContent = `${weather.visibility} km`;
    weather.temperature.unit = 'celsius';
}

function celsiusToFahrenheit(temp) {
    return Math.round((temp * 9 / 5) + 32);
}

elements.temp.addEventListener('click', function () {
    if (weather.temperature.value === 0) return;
    if (weather.temperature.unit === 'celsius') {
        const f = celsiusToFahrenheit(weather.temperature.value);
        this.innerHTML = `${f}&deg;F`;
        weather.temperature.unit = 'fahrenheit';
    } else {
        this.innerHTML = `${weather.temperature.value}&deg;C`;
        weather.temperature.unit = 'celsius';
    }
});

function showNotification(msg) {
    elements.notifText.textContent = msg;
    elements.notification.classList.add('active');
    setTimeout(() => {
        elements.notification.classList.remove('active');
    }, 4000);
}

elements.searchBtn.addEventListener('click', function () {
    const city = elements.searchInput.value.trim();
    if (city) {
        fetchWeatherByCity(city);
        elements.searchInput.value = '';
    }
});

elements.searchInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        const city = this.value.trim();
        if (city) {
            fetchWeatherByCity(city);
            this.value = '';
        }
    }
});

// Initialize app
window.addEventListener('load', function () {
    document.getElementById('current-date').textContent = getCurrentDate();
    renderRecent();
    getLocation();
});

async function fetchForecastByCoords(lat, lon) {
    try {
        const url = `${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Forecast not found');
        const data = await response.json();
        displayForecast(data);
    } catch (err) {
        console.error('Forecast error:', err);
    }
}

async function fetchForecastByCity(city) {
    try {
        const url = `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Forecast not found');
        const data = await response.json();
        displayForecast(data);
    } catch (err) {
        console.error('Forecast error:', err);
    }
}

function displayForecast(data) {
    const grid = document.getElementById('forecast-grid');
    grid.innerHTML = '';
    const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = days[date.getDay()];
        const temp = Math.round(day.main.temp);
        const icon = day.weather[0].icon;
        const card = document.createElement('div');
        card.className = 'forecast-day';
        card.innerHTML = `<p class='day-name'>${dayName}</p><img src='icons/${icon}.png' alt='forecast'><p class='day-temp'>${temp}&deg;</p>`;
        grid.appendChild(card);
    });
}

function getCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' };
    return now.toLocaleDateString('en-US', options);
}

let recentSearches = JSON.parse(localStorage.getItem('recentCities') || '[]');

function addToRecent(city) {
    recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentSearches.unshift(city);
    if (recentSearches.length > 5) recentSearches.pop();
    localStorage.setItem('recentCities', JSON.stringify(recentSearches));
    renderRecent();
}

function renderRecent() {
    const container = document.getElementById('recent-searches');
    container.innerHTML = recentSearches.map(c => `<button class='recent-tag' onclick='fetchWeatherByCity("${c}")'>${c}</button>`).join('');
}
