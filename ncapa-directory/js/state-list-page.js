(() => {
    'use strict';
    const root = document.getElementById('state-list-container');
    if (!root || !root.classList.contains('ncapa-state-list')) return;
    const byId = id => document.getElementById(id);
    const stateCodes = new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
    const territoryFlags = new Set(['AS', 'GU', 'MP', 'PR', 'VI']);
    const search = byId('nsl-search');
    const sort = byId('nsl-sort');
    const status = byId('nsl-status');
    const clear = byId('nsl-clear');
    const retry = byId('nsl-retry');
    const list = byId('state-list');
    let states = [];

    function stateUrl(code) {
        const url = new URL(root.dataset.home, window.location.href);
        url.searchParams.set('ncapa_state', code);
        return url.href;
    }

    function flagUrl(code) {
        if (stateCodes.has(code) || code === 'DC') return `https://flagcdn.com/w160/us-${code.toLowerCase()}.png`;
        if (territoryFlags.has(code)) return `https://flagcdn.com/w160/${code.toLowerCase()}.png`;
        return null;
    }

    function createCard(state) {
        const card = document.createElement('a');
        card.className = 'nsl-card';
        card.href = stateUrl(state.code);
        card.setAttribute('aria-label', `View ${state.name} congressional information`);
        const flag = document.createElement('span');
        flag.className = 'nsl-flag';
        flag.setAttribute('aria-hidden', 'true');
        const fallback = document.createElement('span');
        fallback.className = 'nsl-flag-fallback';
        fallback.textContent = state.code;
        flag.append(fallback);
        const src = flagUrl(state.code);
        if (src) {
            const img = document.createElement('img');
            img.alt = ''; // The adjacent state name conveys the same information.
            img.loading = 'lazy';
            img.decoding = 'async';
            img.className = 'nsl-flag-image';
            img.addEventListener('load', () => { img.classList.add('is-loaded'); fallback.hidden = true; }, { once: true });
            img.addEventListener('error', () => { img.remove(); fallback.hidden = false; }, { once: true });
            img.src = src;
            flag.append(img);
        }
        const name = document.createElement('h3');
        name.textContent = state.name;
        const code = document.createElement('p');
        code.className = 'nsl-code';
        code.textContent = state.code;
        const action = document.createElement('span');
        action.className = 'nsl-card-action';
        action.textContent = 'View state';
        if (!stateCodes.has(state.code)) action.textContent = 'View jurisdiction';
        const arrow = document.createElement('span');
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden', 'true');
        action.append(arrow);
        card.append(flag, name, code, action);
        return card;
    }

    function renderGroup(key, rows) {
        const section = byId(`nsl-${key}-section`);
        const grid = byId(`nsl-${key}-grid`);
        const fragment = document.createDocumentFragment();
        rows.forEach(state => fragment.append(createCard(state)));
        grid.replaceChildren(fragment);
        byId(`nsl-${key}-count`).textContent = String(rows.length);
        section.hidden = rows.length === 0;
    }

    function render() {
        const q = search.value.trim().toLowerCase();
        const direction = sort.value === 'za' ? -1 : 1;
        const filtered = states.filter(s => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q))
            .sort((a, b) => direction * a.name.localeCompare(b.name, 'en'));
        renderGroup('states', filtered.filter(s => stateCodes.has(s.code)));
        renderGroup('other', filtered.filter(s => !stateCodes.has(s.code)));
        status.textContent = filtered.length ? `Showing ${filtered.length} of ${states.length} states and jurisdictions` : (states.length ? 'No matching states or territories. Try another search.' : 'No states or territories are available.');
        clear.hidden = !q;
    }

    async function load() {
        search.disabled = true;
        sort.disabled = true;
        retry.hidden = true;
        clear.hidden = true;
        status.textContent = 'Loading states and territories…';
        status.classList.remove('is-error');
        list.setAttribute('aria-busy', 'true');
        try {
            const response = await fetch(root.dataset.statesApi, { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data.states)) throw new Error('Unexpected states response');
            const unique = new Map();
            data.states.forEach(row => {
                const code = String(row?.state_code || '').trim().toUpperCase();
                const name = String(row?.state_name || '').trim();
                if (/^[A-Z]{2}$/.test(code) && name && !unique.has(code)) unique.set(code, { code, name });
            });
            states = [...unique.values()];
            search.disabled = false;
            sort.disabled = false;
            render();
        } catch (error) {
            console.error('NCAPA directory:', error);
            states = [];
            renderGroup('states', []);
            renderGroup('other', []);
            status.textContent = 'Unable to load the directory. Please try again.';
            status.classList.add('is-error');
            retry.hidden = false;
        } finally {
            list.setAttribute('aria-busy', 'false');
        }
    }
    search.addEventListener('input', render);
    sort.addEventListener('change', render);
    clear.addEventListener('click', () => { search.value = ''; render(); search.focus(); });
    retry.addEventListener('click', load);
    load();
})();
