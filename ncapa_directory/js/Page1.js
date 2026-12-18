const ncapaState = {
    currentState: null,
    members: [],
    committees: [],
};
let expanded = false;

const PLACEHOLDER_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<rect width="100" height="100" fill="#d0d0d8"/>' +
        '<circle cx="50" cy="38" r="18" fill="#9a9aa8"/>' +
        '<path d="M14 100c0-22 16-36 36-36s36 14 36 36z" fill="#9a9aa8"/>' +
        '</svg>'
    );

document.addEventListener("DOMContentLoaded", () => {
    loadCommitteeOptions();
    const states = document.querySelectorAll(".state");
    states.forEach(state => {
        state.addEventListener("click", () => {

            showStateSenators(state.id);
        });
    });
});

async function showStateSenators(stateAbv) {
    const splitPage = document.getElementById("splitPage");
    const heading = document.getElementById("Stateabv");
    ncapaState.currentState = stateAbv;
    if (!expanded) splitPage.classList.add("split");

    try {
        document.getElementById("memberList").textContent = "Loading...";
        const res = await fetch(`${NCAPA.restUrl}states/${stateAbv}`);
        if (!res.ok) throw new Error("Request failed");
        const data = await res.json();
        const comRes = await fetch(`${NCAPA.restUrl}states/${stateAbv}/committees`);
        ncapaState.committees = comRes.ok ? (await comRes.json()).committees : [];
        heading.textContent = data.state.name;
        ncapaState.members = data.members;
        renderSenateMembers(data.members);
        if (expanded) expand();
        else showTopPopulation();
    } catch (err) {
        console.error(err);
    }
}

function collapse(){
    const splitPage = document.getElementById("splitPage");
    splitPage.classList.remove("split");
    document.getElementById("topPop")?.remove();
}


function renderHouseMembers(allMembers, list = document.getElementById("memberList")) {
    if (list.id === "memberList") setActiveTab("house");
    list.replaceChildren();   // clear previous state's results
    const members = allMembers.filter(
        m => (m.chamber || "").toLowerCase() === "house"
    ).sort((a, b) => {
        const da = a.district_number === null || a.district_number === undefined || a.district_number === ""
            ? Infinity : Number(a.district_number);
        const db = b.district_number === null || b.district_number === undefined || b.district_number === ""
            ? Infinity : Number(b.district_number);

        if (da !== db) return da - db;                  
        return (a.last_name || "").localeCompare(b.last_name || "");
    });

    if (!members.length) {
        list.textContent = "No House members found.";
        return;
    }

    members.forEach(m => {
        const card = document.createElement("div");
        card.className = "member-card";
        card.classList.add(partyClass(m.party));
        const img = document.createElement("img");
        img.className = "member-photo";
        img.alt = `${m.first_name} ${m.last_name}`;
        img.src = `https://unitedstates.github.io/images/congress/225x275/${m.bioguide_id}.jpg` || PLACEHOLDER_IMG;
        img.addEventListener("error", () => {
            img.src = PLACEHOLDER_IMG;
        }, { once: true });
        card.appendChild(img);

        const name = document.createElement("h3");
        name.appendChild(profileLink(m));
        card.appendChild(name);

        const details = [
            `${m.chamber}${m.district_number ? " - District " + m.district_number : ""}`,
            m.party ? `Party: ${m.party}` : "",
            m.phone ? `Phone: ${m.phone}` : ""
        ];

        details.filter(Boolean).forEach(text => {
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
        list.appendChild(card);
    });
}

function renderSenateMembers(allMembers, list = document.getElementById("memberList")) {
    if (list.id === "memberList") setActiveTab("senators");
    list.replaceChildren();   // clear previous state's results
    const members = allMembers.filter(
        m => (m.chamber || "").toLowerCase() === "senate"
    );

    if (!members.length) {
        list.textContent = "No House members found.";
        return;
    }

    members.forEach(m => {
        const card = document.createElement("div");
        card.className = "member-card";
        card.classList.add(partyClass(m.party));
        const img = document.createElement("img");
        img.className = "member-photo";
        img.alt = `${m.first_name} ${m.last_name}`;
        img.src = `https://unitedstates.github.io/images/congress/225x275/${m.bioguide_id}.jpg` || PLACEHOLDER_IMG;
        img.addEventListener("error", () => {
            img.src = PLACEHOLDER_IMG;
        }, { once: true });
        card.appendChild(img);

        const name = document.createElement("h3");
        name.appendChild(profileLink(m));
        card.appendChild(name);

        const details = [
            `${m.chamber}${m.district_number ? " - District " + m.district_number : ""}`,
            m.party ? `Party: ${m.party}` : "",
            m.phone ? `Phone: ${m.phone}` : ""
        ];

        details.filter(Boolean).forEach(text => {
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
        list.appendChild(card);
    });
}

function showTopPopulation() {
    document.getElementById("topPop")?.remove();

    const topPop = document.createElement("div");
    topPop.id = "topPop";
    const title = document.createElement("h2");
    title.textContent = `${document.getElementById("Stateabv").textContent} Population`;
    const grid = document.createElement("div");
    grid.className = "full-grid";
    topPop.append(title, grid);

    document.getElementById("splitPage").before(topPop);
    renderPop(ncapaState.currentState, grid);
}

async function renderPop(code, list) {
    list.textContent = "Loading...";
    try {
        const res = await fetch(`${NCAPA.restUrl}states/${code}/population`);
        if (!res.ok) throw new Error("Request failed");
        const data = await res.json();
        list.replaceChildren();
        if (!Array.isArray(data.population) || data.population.length === 0) {
            list.textContent = "No population data for this state.";
            return;
        }
        const pop = data.population;
        pop.forEach(r => {
            const card = document.createElement("div");
            card.className = "member-card";
            const totalpop = document.createElement("h3");
            totalpop.textContent = `${r.demographic_group}: ${r.population_count}`;
            card.appendChild(totalpop);

            const source = document.createElement("p");
            source.textContent = `Data Source: ${r.data_source}`;
            card.appendChild(source);
            list.appendChild(card);
        });
    }catch (err) {
        console.error(err);
        list.textContent = "Population data is unavailable: " + err.message;
    }

}
function setActiveTab(view) {
    document.querySelectorAll(".tab-btn").forEach(btn => {
        const isActive = btn.dataset.view === view;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
    });
}

function createCommitteeDropdown(memberId) {
    const dropdown = document.createElement("details");
    dropdown.className = "committee-dropdown";
    const summary = document.createElement("summary");
    summary.textContent = "Committees";
    dropdown.appendChild(summary);

    const committees = ncapaState.committees.filter(c => c.member_id == memberId);
    const list = document.createElement("div");
    list.className = "committee-list";
    committees.forEach(c => {
        const tag = document.createElement("a");
        tag.href = `${location.pathname}?ncapa_committee=${encodeURIComponent(c.committee_code)}`;
        tag.textContent = committeeName(c.committee_code);
        tag.title = `View members of ${c.committee_code}`;
        list.appendChild(tag);
    });
    dropdown.appendChild(list);
    if (!committees.length) {
        dropdown.append("No committees found.");
    }
    return dropdown;
}

function expand(){
    collapse();
    document.getElementById("fullList")?.remove();
    expanded = true;
    const fullList = document.createElement("div");
    fullList.id = "fullList";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.id = "collapseList";
    closeBtn.textContent = "Collapse List";
    closeBtn.addEventListener("click", () => {
        fullList.remove();
        document.getElementById("splitPage").scrollIntoView({ behavior: "smooth" });
        expanded = false;
    });
    fullList.appendChild(closeBtn);
    const title = document.createElement("h2");
    title.textContent = document.getElementById("Stateabv").textContent;
    fullList.appendChild(title);

    function addSection(label) {
        const heading = document.createElement("h3");
        heading.textContent = label;
        const grid = document.createElement("div");
        grid.className = "full-grid";
        fullList.append(heading, grid);
        return grid;
    }

    renderPop(ncapaState.currentState, addSection("Population"));
    renderSenateMembers(ncapaState.members, addSection("Senators"));
    renderHouseMembers(ncapaState.members, addSection("House"));

    document.getElementById("splitPage").after(fullList);
    fullList.scrollIntoView({ behavior: "smooth" });
}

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