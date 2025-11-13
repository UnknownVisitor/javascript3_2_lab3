// Użycie serwera proxy do pobierania stacji NOAA.
(function () {
    // Używamy względnego URL, który wskaże na naszą trasę Express w index.js
    const API_URL_PROXY = "/stations"; 

    const fetchButton = document.getElementById('fetch-stations');
    const resultArea = document.getElementById('result-area');

    // Funkcja generująca tabelę
    function displayStationsTable(stations) {
        if (!stations || stations.length === 0) {
            resultArea.innerHTML = '<p>Brak wyników. Sprawdź konsolę, aby zobaczyć szczegóły błędu z serwera proxy.</p>';
            return;
        }

        let tableHTML = `
            <table id="stations-table">
                <thead>
                    <tr>
                        <th>Station ID</th>
                        <th>Name</th>
                        <th>Latitude</th>
                        <th>Longitude</th>
                        <th>Mindate</th>
                        <th>Maxdate</th>
                    </tr>
                </thead>
                <tbody>
        `;

        stations.forEach(station => {
            tableHTML += `
                <tr>
                    <td>${station.id || 'N/A'}</td>
                    <td>${station.name || 'N/A'}</td>
                    <td>${station.latitude || 'N/A'}</td>
                    <td>${station.longitude || 'N/A'}</td>
                    <td>${station.mindate ? new Date(station.mindate).toLocaleDateString() : 'N/A'}</td>
                    <td>${station.maxdate ? new Date(station.maxdate).toLocaleDateString() : 'N/A'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        resultArea.innerHTML = tableHTML;
    }

    // Funkcja do obsługi pobierania danych
    async function fetchStations() {

        resultArea.innerHTML = '<p>Ładowanie danych stacji przez serwer proxy...</p>';

        try {
            // Zapytanie do endpointu proxy.
            const response = await fetch(`${API_URL_PROXY}?limit=25`); 

            if (!response.ok) {
                // Oczekujemy, że serwer proxy zwrócił JSON z informacją o błędzie.
                const errorData = await response.json(); 
                throw new Error(errorData.message || errorData.error || response.statusText);
            }

            const data = await response.json();

            console.log("Pobrane dane NOAA przez proxy:", data);

            displayStationsTable(data.results);

        } catch (error) {
            console.error('BŁĄD W FRONT-ENDZIE (Sprawdź, czy serwer Node.js działa):', error);
            resultArea.innerHTML = `<p style="color: red;">Wystąpił błąd: ${error.message}. Sprawdź konsolę serwera Node.js!</p>`;
        }
    }

    // Dodanie zdarzenia do przycisku
    document.getElementById('fetch-stations').addEventListener('click', fetchStations);

})(); 
