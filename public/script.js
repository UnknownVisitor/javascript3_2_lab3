// Użycie serwera proxy do pobierania stacji i danych klimatycznych.
(function () {
    // --- URLs ---
    const STATIONS_API_URL = "/stations"; 
    const DATA_API_URL = "/data"; 
    const DATASETS_API_URL = "/datasets"; // Nowy URL proxy

    // --- Elementy DOM ---
    const fetchStationsButton = document.getElementById('fetch-stations');
    const resultArea = document.getElementById('result-area');

    // Com3_2.2 (Zestawy Danych)
    const fetchDatasetsButton = document.getElementById('fetch-datasets');

    // Com3_2.2 (Pobieranie Danych Klimatycznych)
    const stationIdInput = document.getElementById('station-id');
    const startDateInput = document.getElementById('start-date');
    const fetchDataButton = document.getElementById('fetch-data');


    // --- FUNKCJE POMOCNICZE ---

    // Generowanie tabeli stacji
    function displayStationsTable(stations) {
        if (!stations || stations.length === 0) {
            resultArea.innerHTML = '<p>Brak wyników. Sprawdź konsolę, aby zobaczyć szczegóły błędu z serwera proxy.</p>';
            return;
        }

        let tableHTML = `
            <h2>Wyniki (Com3_2.1: Stacje)</h2>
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

    // Nowa funkcja Com3_2.2 (Endpoint /datasets)
    function displayDatasetsTable(datasets) {
        if (!datasets || datasets.length === 0) {
            resultArea.innerHTML = '<p>Brak dostępnych zestawów danych.</p>';
            return;
        }

        let tableHTML = `
            <h2>Wyniki (Com3_2.2: Zestawy Danych)</h2>
            <table id="datasets-table">
                <thead>
                    <tr>
                        <th>ID Zestawu Danych</th>
                        <th>Nazwa</th>
                        <th>Dostępne Dane Od</th>
                    </tr>
                </thead>
                <tbody>
        `;

        datasets.forEach(dataset => {
            tableHTML += `
                <tr>
                    <td>${dataset.id || 'N/A'}</td>
                    <td>${dataset.name || 'N/A'}</td>
                    <td>${dataset.uidate ? new Date(dataset.uidate).toLocaleDateString() : 'N/A'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        resultArea.innerHTML = tableHTML;
    }


    // Generowanie tabeli danych klimatycznych
    function displayClimateData(data, stationID, date) {
        if (!data || data.length === 0) {
            resultArea.innerHTML = `<p>Brak danych klimatycznych dla stacji ${stationID} w dniu ${date}.</p>`;
            return;
        }
        
        let htmlContent = `
            <h2>Wyniki (Com3_2.2): Dane klimatyczne dla ${stationID} (${date})</h2>
            <table id="climate-data-table">
                <thead>
                    <tr>
                        <th>Typ Danych</th>
                        <th>Wartość</th>
                        <th>Opis</th>
                    </tr>
                </thead>
                <tbody>
        `;

        const dataDescriptions = { 'TMAX': 'Maksymalna temperatura (C/10)', 'TMIN': 'Minimalna temperatura (C/10)', 'PRCP': 'Opady (mm/100)' };
        
        data.forEach(item => {
            const value = item.datatype.includes('T') ? (item.value / 10).toFixed(1) : item.value; 
            const unit = item.datatype.includes('T') ? 'C° / 10' : '';
            const description = dataDescriptions[item.datatype] || item.datatype;

            htmlContent += `
                <tr>
                    <td>${description}</td>
                    <td>${value} ${unit}</td>
                    <td>${item.attributes || 'Brak flag'}</td>
                </tr>
            `;
        });

        htmlContent += '</tbody></table>';
        resultArea.innerHTML = htmlContent;
    }


    // --- FUNKCJE FETCH ---

    async function fetchStations() {
        resultArea.innerHTML = '<p>Ładowanie danych stacji przez serwer proxy...</p>';

        try {
            const response = await fetch(`${STATIONS_API_URL}?limit=25`); 

            if (!response.ok) {
                const errorData = await response.json(); 
                throw new Error(errorData.message || errorData.error || response.statusText);
            }

            const data = await response.json();
            console.log("Pobrane stacje przez proxy:", data);
            
            displayStationsTable(data.results);

        } catch (error) {
            console.error('BŁĄD W FRONT-ENDZIE (Stacje):', error);
            resultArea.innerHTML = `<p style="color: red;">Wystąpił błąd: ${error.message}.</p>`;
        }
    }
    
    async function fetchDatasets() {
        resultArea.innerHTML = '<p>Ładowanie zestawów danych przez serwer proxy...</p>';
        
        try {
            // Zapytanie do endpointu proxy /datasets
            const response = await fetch(`${DATASETS_API_URL}?limit=15`); 

            if (!response.ok) {
                const errorData = await response.json(); 
                throw new Error(errorData.message || errorData.error || response.statusText);
            }

            const data = await response.json();
            console.log("Pobrane zestawy danych przez proxy:", data);
            
            displayDatasetsTable(data.results);

        } catch (error) {
            console.error('BŁĄD W FRONT-ENDZIE (Zestawy Danych):', error);
            resultArea.innerHTML = `<p style="color: red;">Wystąpił błąd: ${error.message}.</p>`;
        }
    }


    // Pobieranie danych klimatycznych - funkcja z poprzedniego kroku
    async function fetchClimateData() {
        const stationID = stationIdInput.value.trim();
        const startDate = startDateInput.value;
        const endDate = startDate; 

        if (!stationID || !startDate) {
            resultArea.innerHTML = '<p style="color: orange;">Proszę podać ID stacji i datę.</p>';
            return;
        }

        resultArea.innerHTML = `<p>Pobieranie danych klimatycznych dla stacji ${stationID} w dniu ${startDate}...</p>`;

        try {
            // Budowanie URL z parametrami dla endpointu proxy /data
            const params = new URLSearchParams({
                datasetid: 'GHCND', 
                stationid: stationID,
                startdate: startDate,
                enddate: endDate,
                limit: 10, 
                units: 'metric',
            });
            
            const url = `${DATA_API_URL}?${params.toString()}`;
            
            const response = await fetch(url);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || errorData.error || response.statusText);
            }

            const data = await response.json();
            
            console.log("Pobrane dane klimatyczne przez proxy:", data);
            
            displayClimateData(data.results, stationID, startDate);

        } catch (error) {
            console.error('BŁĄD W FRONT-ENDZIE (Klimat):', error);
            resultArea.innerHTML = `<p style="color: red;">Wystąpił błąd: ${error.message}</p>`;
        }
    }


    // --- LISTENERY ---
    fetchStationsButton.addEventListener('click', fetchStations);
    fetchDatasetsButton.addEventListener('click', fetchDatasets);
    fetchDataButton.addEventListener('click', fetchClimateData);

})();
