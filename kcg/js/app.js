
// =============================================
// KASUBAY - APPLICATION INTERACTIONS
// =============================================

const searchToggle = document.getElementById("searchToggle");
const searchPanel = document.getElementById("searchPanel");

const menuToggle = document.getElementById("menuToggle");
const menuPanel = document.getElementById("menuPanel");

const searchInput = document.getElementById("locationSearch");
const searchResults = document.getElementById("searchResults");


// =============================================
// HAMBURGER MENU
// =============================================

menuToggle.addEventListener("click", function() {

    menuPanel.classList.toggle("active");

    searchPanel.classList.remove("active");

});


// =============================================
// SEARCH PANEL
// =============================================

searchToggle.addEventListener("click", function() {

    searchPanel.classList.toggle("active");

    menuPanel.classList.remove("active");

    if (searchPanel.classList.contains("active")) {
        searchInput.focus();
    }

});


// =============================================
// SEARCH LOCATIONS
// =============================================

searchInput.addEventListener("input", function() {

    const query = searchInput.value.toLowerCase().trim();

    searchResults.innerHTML = "";

    if (!query) return;

    const results = campusLocations.filter(function(location) {

        return location.name.toLowerCase().includes(query);

    });

    if (results.length === 0) {

        searchResults.textContent = "No locations found.";

        return;

    }

    results.forEach(function(location) {

        const result = document.createElement("div");

        result.className = "search-result";
        result.textContent = location.name;

        result.addEventListener("click", function() {

            const x = mapImageWidth * (location.x / 100);
            const y = mapImageHeight * (1 - location.y / 100);

            campusMap.flyTo([y, x], 0.5, {
                animate: true,
                duration: 1.5,
                easeLinearity: 0.25
            });

            showLocation(location);

            searchPanel.classList.remove("active");

            searchInput.value = "";
            searchResults.innerHTML = "";

        });

        searchResults.appendChild(result);

    });

});


// =============================================
// RESET MAP
// =============================================

document.getElementById("resetButton")
    .addEventListener("click", function() {

        if (campusMap) {
            campusMap.fitBounds([
                [0, 0],
                [mapImageHeight, mapImageWidth]
            ]);
        }

        closeLocation();

        menuPanel.classList.remove("active");

    });


// =============================================
// ABOUT KASUBAY
// =============================================

document.getElementById("aboutButton")
    .addEventListener("click", function() {

        alert(
            "KasUbAy\n\n" +
            "University of Antique Campus Guide\n\n" +
            "Helping students and visitors explore the campus."
        );

        menuPanel.classList.remove("active");

    });

// =============================================
// QR-BASED CURRENT LOCATION
// =============================================

let currentQRLocation = null;

const locateButton = document.getElementById("locateButton");

// Identify the last QR-scanned campus location
function initializeQRLocation() {

    const urlParams = new URLSearchParams(window.location.search);
    const scannedLocationId = urlParams.get("location");

    // A newly scanned QR code takes priority
    const savedLocationId =
        scannedLocationId ||
        localStorage.getItem("kasubayCurrentLocationId");

    if (!savedLocationId) return;

    const location = campusLocations.find(function(item) {
        return item.id === savedLocationId;
    });

    if (!location) {
        showStatus("QR location not found. Please scan a valid campus QR code.");
        return;
    }

    currentQRLocation = location;

    // Remember the last scanned location
    localStorage.setItem(
        "kasubayCurrentLocationId",
        location.id
    );

    // Automatically display the scanned location
    const x = mapImageWidth * (location.x / 100);
    const y = mapImageHeight * (1 - location.y / 100);

    campusMap.setView([y, x], 0.5);

    showLocation(location);

    showStatus("Current location identified: " + location.name);
}


// Current location button
locateButton.addEventListener("click", function() {

    if (!currentQRLocation) {
        showStatus("Please scan a campus QR code to identify your location.");
        return;
    }

    const x = mapImageWidth * (currentQRLocation.x / 100);
    const y = mapImageHeight * (1 - currentQRLocation.y / 100);

    // Smoothly fly toward the identified location
    campusMap.flyTo(
        [y, x],
        0.5,
        {
            animate: true,
            duration: 1.5,
            easeLinearity: 0.25
        }
    );

    showLocation(currentQRLocation);

    showStatus("Returned to: " + currentQRLocation.name);

});
