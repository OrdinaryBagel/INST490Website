const PLACEHOLDER_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<rect width="100" height="100" fill="#d0d0d8"/>' +
        '<circle cx="50" cy="38" r="18" fill="#9a9aa8"/>' +
        '<path d="M14 100c0-22 16-36 36-36s36 14 36 36z" fill="#9a9aa8"/>' +
        '</svg>'
    );

document.addEventListener("DOMContentLoaded", async () => {
    loadCommitteeOptions();
    const code = (new URLSearchParams(location.search).get("ncapa_committee") || "").trim();
    const heading = document.getElementById("committeeHeading");
    const results = document.getElementById("committeeResults");

    if (!code) {
        heading.textContent = "Enter a committee code.";
        return;
    }
    heading.textContent = `Members on ${committeeName(code)}(${code.toUpperCase()})`;
    results.textContent = "Loading...";

    try {
        const res = await fetch(`${NCAPA.restUrl}committees/${encodeURIComponent(code)}/members`);
        if (!res.ok) throw new Error("Request failed");
        const data = await res.json();
        results.replaceChildren();

        if (!data.members.length) {
            results.textContent = "No members found for that committee code.";
            return;
        }

        data.members.forEach(m => {
            const card = document.createElement("div");
            card.className = "member-card";
            card.classList.add(partyClass(m.party));
            const img = document.createElement("img");
            img.className = "member-photo";
            img.alt = `${m.first_name} ${m.last_name}`;
            img.src = `https://unitedstates.github.io/images/congress/225x275/${m.bioguide_id}.jpg`;
            img.addEventListener("error", () => {
                img.src = PLACEHOLDER_IMG;
            }, { once: true });
            card.appendChild(img);

            const name = document.createElement("h3");
            name.appendChild(profileLink(m));
            card.appendChild(name);

            const place = m.state_code
                ? `${m.state_code}${m.district_number ? "-" + m.district_number : ""}`
                : "";

            [
                m.chamber ? `${m.chamber}${m.district_number ? " - District " + m.district_number : ""}` : place,
                m.party ? `Party: ${m.party}` : "",
                m.phone ? `Phone: ${m.phone}` : "",
                m.office ? `Office: ${m.office}` : ""
            ].filter(Boolean).forEach(text => {
                const p = document.createElement("p");
                p.textContent = text;
                card.appendChild(p);
            });

            if (m.website) {
                const p = document.createElement("p");
                const a = document.createElement("a");
                a.href = m.website;
                a.textContent = "Website";
                a.target = "_blank";
                a.rel = "noopener noreferrer";
                p.appendChild(a);
                card.appendChild(p);
            }
            card.appendChild(createCommitteeDropdown(m.member_id));
            results.appendChild(card);
        });
    } catch (err) {
        console.error(err);
        results.textContent = "Could not load committee members.";
    }
});

async function loadCommitteeOptions() {
    const list = document.getElementById("committeeOptions");
    if (!list) return;
    try {
        const res = await fetch(`${NCAPA.restUrl}committees`);
        if (!res.ok) return;
        const data = await res.json();
        data.committees.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.committee_code;
            opt.label = committeeName(c.committee_code);
            list.appendChild(opt);
        });
    } catch (err) {
        console.error(err);
    }
}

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