
const STATE_FIPS = {
    AL: "01", AK: "02", AZ: "04", AR: "05", CA: "06", CO: "08",
    CT: "09", DE: "10", DC: "11", FL: "12", GA: "13", HI: "15",
    ID: "16", IL: "17", IN: "18", IA: "19", KS: "20", KY: "21",
    LA: "22", ME: "23", MD: "24", MA: "25", MI: "26", MN: "27",
    MS: "28", MO: "29", MT: "30", NE: "31", NV: "32", NH: "33",
    NJ: "34", NM: "35", NY: "36", NC: "37", ND: "38", OH: "39",
    OK: "40", OR: "41", PA: "42", RI: "44", SC: "45", SD: "46",
    TN: "47", TX: "48", UT: "49", VT: "50", VA: "51", WA: "53",
    WV: "54", WI: "55", WY: "56"
};

document.addEventListener("DOMContentLoaded", async () => {
    const status = document.getElementById("profile-status");
    const memberId = new URLSearchParams(window.location.search).get("ncapa_member");

    if (!/^\d+$/.test(memberId || "")) {
        status.textContent = "No representative selected.";
        return;
    }

    try {
        const res = await fetch(`${NCAPA.restUrl}members/${memberId}/profile`);
        if (res.status === 404) throw new Error("Representative not found.");
        if (!res.ok) throw new Error("Unable to load representative data.");
        const data = await res.json();
        if (data.member.chamber.toLowerCase() === "senate") {

        const response = await fetch(
         `${NCAPA.restUrl}states/${data.member.state_code}/population`
        );

        if (!response.ok) {
            throw new Error("State population request failed");
        }

        const stateData = await response.json();

        data.demographics = stateData.population;
    }

        const state = data.member.state_code;
        const dn = data.member.district_number;
        const district = (dn !== null && dn !== undefined && dn !== "")
        ? String(dn).padStart(2, "0")
        : "";

renderProfile(data, state, district);

        renderProfile(data, state, district);
        status.textContent = "";
        loadDistrictMap(state, district);
    } catch (error) {
        status.textContent = error.message;
        console.error("Representative profile error:", error);
    }
});

async function loadRepresentativeProfile(state, district, status) {
    if (!window.congressAjax || !window.congressAjax.url || !window.congressAjax.nonce) {
        status.textContent = "Representative data is only available on the configured WordPress site.";
        return;
    }

    try {
        const response = await fetch(window.congressAjax.url, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                action: "load_congress_member_profile",
                nonce: window.congressAjax.nonce,
                state,
                district: String(Number(district))
            })
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(result.data?.message || "Unable to load representative data.");
        }

        renderProfile(result.data, state, district);
        status.textContent = "";
    } catch (error) {
        status.textContent = error.message || "Unable to load representative data.";
        console.error("Representative profile error:", error);
    }
}

function renderProfile(data, state, district) {
    const member = data.member;
    const demographics = data.demographics;
    const districtNumber = String(Number(district));

    setText("representative-name", member.name);
    const isHouse = (member.chamber || "").toLowerCase() === "house";
    setText("representative-position", isHouse
    ? `U.S. House of Representatives · ${state} District ${districtNumber}`
    : `U.S. Senate · ${state}`);
    setText("representative-party", member.party ? `Party: ${member.party}` : "");
    setText("district-name", isHouse
    ? `${state} Congressional District ${districtNumber}`
    : `${state} (statewide)`);
    setText("representative-address", member.address);
    setText("representative-phone", member.phone);
    setContactLink("representative-website", member.website);
    setContactLink("representative-contact", member.contact);
    setText(
        "district-description",
        `Geographic area represented by ${member.name}. County-level data is not included in the current SQL data.`
    );

    const photoContainer = document.querySelector(".profile-photo");
    photoContainer.replaceChildren();
    if (isHttpUrl(member.photo_url)) {
        const image = document.createElement("img");
        image.src = member.photo_url;
        image.alt = `${member.name} official photograph`;
        image.onerror = () => setUnavailablePhoto(photoContainer);
        photoContainer.append(image);
    } else {
        setUnavailablePhoto(photoContainer);
    }

    const countyList = document.getElementById("county-list");
    countyList.replaceChildren();
    const countyMessage = document.createElement("li");
    countyMessage.textContent = "County data is not included in the current SQL data.";
    countyList.append(countyMessage);

    const asian = data.demographics.find(
    d => d.demographic_group === "Asian alone or in combination"
);

const htc = data.demographics.find(
    d => d.demographic_group === "Asian hard-to-count"
);

    const asianPopulation = Number(asian?.population_count);
    const htcPopulation = Number(htc?.population_count);
    const percentage = Number(htc?.population_percentage);

    setText("aapi-population", formatPopulation(asianPopulation));
    setText("aapi-percentage",
        Number.isFinite(percentage) ? `${percentage.toFixed(2)}%` : "Unavailable"
    );
    setText("aapi-share",
        Number.isFinite(percentage) ? `${percentage.toFixed(2)}%` : "Unavailable"
    );
    setText("total-population", formatPopulation(htcPopulation));

    document.getElementById("aapi-progress").style.width =
        Number.isFinite(percentage)
            ? `${Math.max(0, Math.min(percentage, 100))}%`
            : "0%";
}

function setText(id, value) {
    const element = document.getElementById(id);
    element.textContent = value || "Unavailable";
}

function setContactLink(id, value) {
    const element = document.getElementById(id);
    element.replaceChildren();
    if (!isHttpUrl(value)) {
        element.textContent = "Not available";
        return;
    }

    const link = document.createElement("a");
    link.href = value;
    link.textContent = value;
    link.rel = "noopener noreferrer";
    element.append(link);
}

function isHttpUrl(value) {
    if (!value) return false;
    try {
        return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

function formatPopulation(value) {
    return Number.isFinite(value) ? Math.round(value).toLocaleString() : "Unavailable";
}

function setUnavailablePhoto(container) {
    const fallback = document.createElement("span");
    fallback.textContent = "Photo unavailable";
    container.replaceChildren(fallback);
}

function loadDistrictMap(state, district) {
    const mapElement = document.getElementById("district-map");
    const stateFips = Object.prototype.hasOwnProperty.call(STATE_FIPS, state)
        ? STATE_FIPS[state]
        : null;
    if (!stateFips || !/^\d{1,2}$/.test(district)) {
        mapElement.textContent = "A valid state and congressional district are required to display the map.";
        return;
    }
    if (!window.L) {
        mapElement.textContent = "The district map library could not be loaded.";
        return;
    }

    const map = L.map(mapElement);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    const censusURL =
        "https://tigerweb.geo.census.gov/arcgis/rest/services/" +
        "TIGERweb/Legislative/MapServer/8/query";
    const query = new URLSearchParams({
        where: `STATE='${stateFips}' AND CD119='${district}'`,
        outFields: "STATE,CD119,BASENAME",
        returnGeometry: "true",
        outSR: "4326",
        f: "geojson"
    });

    fetch(`${censusURL}?${query}`)
        .then(response => {
            if (!response.ok) throw new Error("Unable to retrieve district boundaries.");
            return response.json();
        })
        .then(data => {
            if (!data.features?.length) throw new Error("No matching district was found.");
            const districtLayer = L.geoJSON(data, {
                style: {
                    color: "#F43F4F",
                    weight: 3,
                    fillColor: "#205B7C",
                    fillOpacity: 0.35
                }
            }).addTo(map);
            map.fitBounds(districtLayer.getBounds(), { padding: [20, 20] });
            districtLayer.bindPopup(
                `<strong>${state} Congressional District ${Number(district)}</strong>`
            );
        })
        .catch(error => {
            console.error("District map error:", error);
            mapElement.textContent = "Unable to load this district map.";
        });
}
