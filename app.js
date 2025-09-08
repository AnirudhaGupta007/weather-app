const API_KEY = ''; // Get from openweathermap.org
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

let weather = {
    temperature: { value: 0, unit: 'celsius' },
    description: '',
    iconId: '',
    city: '',
    country: '',
    humidity: 0,
    windSpeed: 0,
    feelsLike: 0
};
