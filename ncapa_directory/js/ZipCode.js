
document.addEventListener("DOMContentLoaded", async () => {
    const heading = document.getElementById("zipHeading");
    const results = document.getElementById("zipResults");
    if (!results) return;

    const zip = new URLSearchParams(window.location.search).get("ncapa_zip");

    // the URL is user-controlled, so check it before using it
    if (!zip || !/^\d{5}$/.test(zip)) {
        results.textContent = "Enter a 5-digit ZIP code.";
        return;
    }

    heading.textContent = `Representatives for ZIP ${zip}`;
    results.textContent = "Loading...";

    try {
        const res = await fetch(`${NCAPA.restUrl}zip/${zip}`);
        if (res.status === 404) {
            results.textContent = "No districts found for that ZIP code.";
            return;
        }
        if (!res.ok) throw new Error("Request failed: " + res.status);

        const data = await res.json();
        results.replaceChildren();

        if (data.members.length > 1) {
            const note = document.createElement("p");
            note.textContent =
                "This ZIP code spans more than one district. " +
                "Use your full street address to confirm which is yours.";
            results.appendChild(note);
        }

        data.members.forEach(m => {
            const card = document.createElement("div");
            card.className = "member-card";
            card.classList.add(partyClass(m.party));
            const info = document.createElement("div");
            info.className = "member-info";
            const img = document.createElement("img");
            img.className = "member-photo";
            img.alt = `${m.first_name} ${m.last_name}`;
            img.src = `https://unitedstates.github.io/images/congress/225x275/${m.bioguide_id}.jpg` || PLACEHOLDER_IMG;
            img.addEventListener("error", () => {
                img.src = PLACEHOLDER_IMG;
            }, { once: true });
            card.appendChild(img);

            //const name = document.createElement("h3");
            //name.textContent = `${m.first_name} ${m.last_name}`;
            //info.appendChild(name);
            const name = document.createElement("h3");
            name.appendChild(profileLink(m));
            card.appendChild(name);

            [
                m.chamber ? `${m.party}` : "",
                `${m.state_code}-${m.district_number}`,
                m.phone ? `Phone: ${m.phone}` : "",
                m.office ? `Office: ${m.office}` : ""
            ].filter(Boolean).forEach(text => {
                const p = document.createElement("p");
                p.textContent = text;
                info.appendChild(p);
            });

            card.appendChild(info);
            card.appendChild(createCommitteeDropdown(m.member_id));
            results.appendChild(card);
        });
    } catch (err) {
        console.error(err);
        results.textContent = "Could not look up that ZIP code.";
    }
});

async function getMemberCommittees(memberId) {
    const res = await fetch(`${NCAPA.restUrl}members/${memberId}/committees`);
    if (!res.ok) throw new Error("Request failed");
    return (await res.json()).committees.map(c => c.committee_code);
}
function createCommitteeDropdown(memberId) {
    const dropdown = document.createElement("details");
    dropdown.className = "committee-dropdown";

    const summary = document.createElement("summary");
    summary.textContent = "Committees";
    dropdown.appendChild(summary);

    const list = document.createElement("div");
    list.className = "committee-list";
    dropdown.appendChild(list);

    let loaded = false;
    dropdown.addEventListener("toggle", async () => {
        if (!dropdown.open || loaded) return;
        loaded = true;
        list.textContent = "Loading...";
        try {
            const codes = await getMemberCommittees(memberId);
            list.replaceChildren();
            if (!codes.length) {
                list.textContent = "No committees found.";
                return;
            }
            codes.forEach(code => {
                const tag = document.createElement("a");
                tag.href = `${location.pathname}?ncapa_committee=${encodeURIComponent(code)}`;
                tag.textContent = committeeName(code);
                tag.title = `View members of ${code}`;
                list.appendChild(tag);
            });
        } catch (err) {
            console.error(err);
            loaded = false;   // let them retry by reopening
            list.textContent = "Could not load committees.";
        }
    });
    return dropdown;
}

function partyClass(party) {
    const p = (party || "").trim().toLowerCase();
    if (p.startsWith("republican") || p === "r") return "party-rep";
    if (p.startsWith("democrat") || p === "d") return "party-dem";
    return "party-other";   // independent, missing, anything else
}

function profileLink(m) {
    const a = document.createElement("a");
    a.href = `${location.pathname}?ncapa_member=${encodeURIComponent(m.member_id)}`;
    a.textContent = `${m.first_name} ${m.last_name}`;
    return a;
}