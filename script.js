const cityInput = document.getElementById("city");
        const resultado = document.getElementById("resultado");

        // Adiciona um listener para a tecla "Enter" no campo de input
        cityInput.addEventListener("keyup", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                buscarClima();
            }
        });

        async function buscarClima() {
            const city = cityInput.value.trim();

            // Mostra um feedback de carregamento
            resultado.innerHTML = `<p class="text-white/90">Buscando...</p>`;

            if (!city) {
                resultado.innerHTML =
                    `<p class="text-red-300 font-semibold">❌ Por favor, digite o nome de uma cidade!</p>`;
                return;
            }

            try {
                // 1. Busca as coordenadas geográficas da cidade
                const geoURL =
                    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;
                const geoResponse = await fetch(geoURL);
                const geoData = await geoResponse.json();

                if (!geoData.results || geoData.results.length === 0) {
                    resultado.innerHTML =
                        `<p class="text-red-300 font-semibold">❌ Cidade não encontrada. Tente novamente.</p>`;
                    return;
                }

                const {
                    latitude,
                    longitude,
                    name,
                    country,
                    country_code
                } = geoData.results[0];

                // 2. Busca os dados do tempo usando as coordenadas
                const weatherURL =
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`;
                const weatherResponse = await fetch(weatherURL);
                const weatherData = await weatherResponse.json();

                const temp = weatherData.current.temperature_2m;
                const humidity = weatherData.current.relative_humidity_2m;
                const code = weatherData.current.weather_code;

                // Mapeia os códigos do tempo para ícones emoji
                const icones = {
                    0: "☀️", // Céu limpo
                    1: "🌤️", // Principalmente limpo
                    2: "⛅", // Parcialmente nublado
                    3: "☁️", // Nublado
                    45: "🌫️", // Nevoeiro
                    48: "🌫️", // Nevoeiro depositando geada
                    51: "🌦️", // Chuvisco leve
                    61: "🌧️", // Chuva leve
                    71: "❄️", // Queda de neve leve
                    95: "⛈️", // Trovoada
                };
                const icone = icones[code] || "🌡️"; // Ícone padrão

                const flagURL = `https://flagcdn.com/w40/${country_code.toLowerCase()}.png`;

                // 3. Exibe o resultado formatado
                resultado.innerHTML = `
        <div class="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-md border border-white/20 animate-fade-in text-center w-full">
          <img src="${flagURL}" alt="Bandeira de ${country}" class="w-10 h-auto mx-auto mb-2 rounded shadow"/>
          <h2 class="text-2xl font-bold mb-2 drop-shadow-md">${name}, ${country}</h2>
          <div class="text-5xl my-3 drop-shadow-lg">${icone}</div>
          <p class="text-lg">🌡 Temperatura: <span class="font-bold">${temp}°C</span></p>
          <p class="text-lg">💧 Umidade: <span class="font-bold">${humidity}%</span></p>
        </div>
        `;

            } catch (err) {
                console.error("Erro na busca:", err);
                resultado.innerHTML =
                    `<p class="text-red-300 font-semibold">❌ Ocorreu um erro ao buscar a previsão. Tente mais tarde.</p>`;
            }
        }