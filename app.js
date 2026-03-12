(async function() {
            const cities = [
                { name: 'Delhi', lat: 28.61, lon: 77.23 },
                { name: 'London', lat: 51.50, lon: -0.12 },
                { name: 'Tokyo', lat: 35.68, lon: 139.69 }
            ];

            const loader = document.getElementById('loader');
            const container = document.getElementById('weather-container');
            const globalErrorDiv = document.getElementById('global-error');

            // Map WMO codes to emoji + condition text
            function getWeatherInfo(code) {
                if (code === 0) return { emoji: '☀️', text: 'Clear' };
                if (code <= 3) return { emoji: '⛅', text: 'Partly cloudy' };
                if (code <= 48) return { emoji: '☁️', text: 'Cloudy' };
                if (code <= 67) return { emoji: '🌧️', text: 'Rain' };
                if (code <= 77) return { emoji: '❄️', text: 'Snow' };
                if (code <= 99) return { emoji: '⛈️', text: 'Thunderstorm' };
                return { emoji: '🌍', text: 'Unknown' };
            }

            // Fetch one city – returns a promise that never rejects (always an object)
            async function fetchCityWeather(city) {
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;
                try {
                    const response = await fetch(url);
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    const data = await response.json();
                    const w = data.current_weather;
                    return {
                        city: city.name,
                        temp: w.temperature,
                        code: w.weathercode
                    };
                } catch (err) {
                    // Return an error object instead of throwing
                    return {
                        city: city.name,
                        error: true,
                        message: err.message
                    };
                }
            }

            try {
                // Fire all requests simultaneously
                const results = await Promise.all(cities.map(fetchCityWeather));

                // Hide loader
                loader.style.display = 'none';

                // Render each result
                results.forEach(data => {
                    const card = document.createElement('div');
                    card.className = 'card' + (data.error ? ' error-card' : '');

                    if (data.error) {
                        card.innerHTML = `
                            <h2>${data.city}</h2>
                            <div class="emoji">❌</div>
                            <div class="error-message">${data.message}</div>
                        `;
                    } else {
                        const info = getWeatherInfo(data.code);
                        card.innerHTML = `
                            <h2>${data.city}</h2>
                            <div class="emoji">${info.emoji}</div>
                            <div class="temp">${Math.round(data.temp)}<small>°C</small></div>
                            <div class="condition">${info.text}</div>
                        `;
                    }
                    container.appendChild(card);
                });
            } catch (fatalError) {
                // Only if something really unexpected happens (e.g., syntax error)
                loader.style.display = 'none';
                globalErrorDiv.style.display = 'block';
                globalErrorDiv.textContent = 'Fatal error: ' + fatalError.message;
            }
        })();