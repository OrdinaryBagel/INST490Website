
document.addEventListener("DOMContentLoaded", function () {

    // Get the selected state and district from the page URL.
    // Maryland's 4th District is used as a temporary test example.
    const params = new URLSearchParams(window.location.search);

    const state = (params.get("state") || "MD").toUpperCase();
    const district = (params.get("district") || "04").padStart(2, "0");

    const mapElement = document.getElementById("district-map");

    if (!mapElement) {
        console.error("District map container was not found.");
        return;
    }

    // Create the map.
    const map = L.map("district-map");

    // Add the background street map.
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Start with a temporary view of the selected state.
    map.setView([39.0, -77.0], 7);

    // Census Bureau 119th Congressional District boundary service.
    const censusURL =
        "https://tigerweb.geo.census.gov/arcgis/rest/services/" +
        "TIGERweb/Legislative/MapServer/8/query";

    // Find the matching state and congressional district.
    const query = new URLSearchParams({
        where: `STATE='24' AND CD119='04'`,
        outFields: "STATE,CD119,BASENAME",
        returnGeometry: "true",
        outSR: "4326",
        f: "geojson"
    });

    fetch(`${censusURL}?${query.toString()}`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to retrieve district boundaries.");
            }
            return response.json();
        })
        .then(data => {

            if (!data.features || data.features.length === 0) {
                throw new Error("No matching congressional district was found.");
            }

            // Draw and highlight the selected district.
            const districtLayer = L.geoJSON(data, {
                style: {
                    color: "#F43F4F",
                    weight: 3,
                    fillColor: "#205B7C",
                    fillOpacity: 0.35
                }
            }).addTo(map);

            // Zoom the map to fit the district boundary.
            map.fitBounds(districtLayer.getBounds(), {
                padding: [20, 20]
            });

            // Display the district name when clicked.
            districtLayer.bindPopup(
                `<strong>${state} Congressional District ${parseInt(district, 10)}</strong>`
            );

        })
        .catch(error => {
            console.error("District map error:", error);
            mapElement.innerHTML =
                "<p>Unable to load this district map. Please check the state and district information.</p>";
        });

});
