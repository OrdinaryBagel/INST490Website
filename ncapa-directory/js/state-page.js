/* State overview: consumes the existing NCAPA REST endpoints. */
(() => {
    'use strict';
    async function loadState() {
        const root = document.getElementById('ncapa-state-page');
        if (!root) return;
        const byId = id => document.getElementById(id);
        const status = byId('state-status');
        const code = (new URLSearchParams(window.location.search).get('ncapa_state') || '').toUpperCase();
        const select = byId('ncapa-state-select');
        const groups = [byId('demographics-list'), byId('senators-list'), byId('representatives-list')];
        const validCode = value => /^[A-Z]{2}$/.test(value);
        const validBioguide = value => /^[A-Z][0-9]{6}$/i.test(value || '');
        const make = (tag, className, text) => {
            const el = document.createElement(tag);
            if (className) el.className = className;
            if (text !== undefined) el.textContent = text;
            return el;
        };
        const pageUrl = (key, value) => {
            const url = new URL(root.dataset.home, window.location.href);
            url.searchParams.set(key, value);
            return url.href;
        };
        const apiUrl = (base, segment, params = {}) => {
            const url = new URL(base, window.location.href);
            if (segment) {
                if (url.searchParams.has('rest_route')) {
                    url.searchParams.set('rest_route', url.searchParams.get('rest_route').replace(/\/$/, '') + '/' + segment);
                } else {
                    url.pathname = url.pathname.replace(/\/$/, '') + '/' + segment;
                }
            }
            Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
            return url.href;
        };
        async function getJSON(url) {
            const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
            if (!response.ok) throw new Error(`Request failed (${response.status})`);
            return response.json();
        }
        function message(container, text) {
            container.replaceChildren(make('p', 'empty-message', text));
            container.setAttribute('aria-busy', 'false');
        }
        function error(text) {
            status.hidden = false;
            status.classList.add('is-error');
            status.textContent = text;
        }
        function wireNavigation() {
            const links = [...root.querySelectorAll('.state-tabs a')];
            function update() {
                const hash = window.location.hash || '#state-overview';
                links.forEach(link => {
                    const active = link.getAttribute('href') === hash;
                    link.classList.toggle('is-active', active);
                    if (active) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                });
            }
            window.addEventListener('hashchange', update);
            update();
        }
        async function loadSelector() {
            try {
                const data = await getJSON(root.dataset.statesApi);
                if (!Array.isArray(data.states)) throw new Error('Unexpected states response');
                const states = data.states.filter(s => validCode(String(s.state_code || '').toUpperCase()));
                if (!states.length) throw new Error('No states');
                select.replaceChildren(new Option('Select a state', ''));
                states.forEach(s => {
                    const value = String(s.state_code).toUpperCase();
                    select.add(new Option(s.state_name || value, value));
                });
                select.value = states.some(s => String(s.state_code).toUpperCase() === code) ? code : '';
                select.disabled = false;
                select.addEventListener('change', () => {
                    if (validCode(select.value)) window.location.assign(pageUrl('ncapa_state', select.value));
                });
            } catch (err) {
                select.replaceChildren(new Option('States unavailable', ''));
                console.warn('NCAPA state selector:', err);
            }
        }
        const formatNumber = (value, percent = false) => {
            if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) return 'Not available';
            return Number(value).toLocaleString('en-US', percent ? { maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }) + (percent ? '%' : '');
        };
        function renderDemographics(rows) {
            const container = byId('demographics-list');
            if (!Array.isArray(rows) || !rows.length) {
                message(container, 'No historical demographic data is available for this jurisdiction.');
                byId('demographics-source').hidden = true;
                return;
            }
            // Compare the same census year rather than mixing records from different releases.
            const years = rows.map(r => Number(r.census_year)).filter(y => Number.isInteger(y) && y > 0);
            const latest = years.length ? Math.max(...years) : null;
            const selected = latest === null ? rows : rows.filter(r => Number(r.census_year) === latest);
            const asian = selected.find(r => r.demographic_group === 'Asian alone or in combination');
            const htc = selected.find(r => r.demographic_group === 'Asian hard-to-count');
            const metrics = [
                ['Asian alone or in combination population', asian?.population_count, 'people'],
                ['Asian hard-to-count population', htc?.population_count, 'person'],
                ['Share of Asian population hard-to-count', htc?.population_percentage, '%']
            ];
            container.replaceChildren();
            for (const [label, value, icon] of metrics) {
                const card = make('article', 'demographic-card');
                const symbol = make('span', 'metric-icon');
                symbol.setAttribute('aria-hidden', 'true');
                // Constant SVG markup, never populated with API data.
                if (icon === '%') symbol.textContent = '%';
                else symbol.innerHTML = icon === 'people'
                    ? '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7" r="3"/><circle cx="5" cy="9" r="2.5"/><circle cx="19" cy="9" r="2.5"/><path d="M7 20v-4a5 5 0 0 1 10 0v4H7ZM1 19v-3a4 4 0 0 1 5-3v6H1Zm17 0v-6a4 4 0 0 1 5 3v3h-5Z"/></svg>'
                    : '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3H4Z"/></svg>';
                card.append(symbol, make('h3', '', label), make('p', 'metric-value', formatNumber(value, icon === '%')));
                container.append(card);
            }
            container.setAttribute('aria-busy', 'false');
            if (latest !== 2015) {
                const source = byId('demographics-source').lastElementChild;
                source.textContent = `Demographic data${latest ? `, reference year ${latest}` : ''}. ${selected.find(r => r.data_source)?.data_source || 'See the source dataset for the reference period.'} These categories do not represent comprehensive AANHPI population counts.`;
            }
        }
        function addLink(parent, text, url, external = false) {
            const a = make('a', '', text);
            a.href = url;
            if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
            parent.append(a);
        }
        function renderMembers(id, members, chamber) {
            const container = byId(id);
            container.replaceChildren();
            if (!members.length) {
                message(container, chamber === 'Senate' ? 'No senators are listed for this jurisdiction.' : 'No House representatives are listed for this jurisdiction.');
                return;
            }
            for (const member of members) {
                const name = [member.first_name, member.last_name].filter(Boolean).join(' ') || 'Congressional member';
                const district = member.district_number;
                const role = chamber === 'Senate' ? 'U.S. Senator' : (district === null || district === undefined || district === '' ? 'U.S. House' : Number(district) === 0 ? 'At-large district' : `District ${district}`);
                const card = make('article', 'member-card');
                const photoWrap = make('div', 'member-photo-wrap');
                const initials = make('span', 'photo-fallback', name.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase());
                initials.setAttribute('aria-hidden', 'true');
                photoWrap.append(initials);
                if (validBioguide(member.bioguide_id)) {
                    const img = make('img', 'member-photo');
                    img.alt = ''; // The adjacent member name already identifies the portrait.
                    img.loading = 'lazy';
                    img.addEventListener('error', () => img.remove(), { once: true });
                    img.src = `https://unitedstates.github.io/images/congress/225x275/${encodeURIComponent(member.bioguide_id)}.jpg`;
                    photoWrap.append(img);
                }
                const info = make('div', 'member-info');
                info.append(make('p', 'member-role', role), make('h3', '', name));
                if (member.party) info.append(make('p', 'member-party', member.party));
                const start = String(member.term_start || '').match(/^\d{4}/)?.[0];
                const end = String(member.term_end || '').match(/^\d{4}/)?.[0];
                if (start && end) info.append(make('p', 'member-term', `Term: ${start}–${end}`));
                const links = make('div', 'member-links');
                if (validBioguide(member.bioguide_id)) addLink(links, 'View profile →', pageUrl('ncapa_member', member.bioguide_id));
                if (member.website) {
                    try {
                        const url = new URL(member.website);
                        if (['https:', 'http:'].includes(url.protocol)) addLink(links, 'Website ↗', url.href, true);
                    } catch (_) { /* Skip malformed website URLs. */ }
                }
                if (member.phone) {
                    const phone = String(member.phone).trim();
                    const dial = phone.replace(/[^+0-9]/g, '');
                    if (/^\+?\d{7,15}$/.test(dial)) addLink(links, phone, `tel:${dial}`);
                }
                info.append(links);
                card.append(photoWrap, info);
                container.append(card);
            }
            container.setAttribute('aria-busy', 'false');
        }
        wireNavigation();
        loadSelector();
        if (!validCode(code)) {
            byId('state-name').textContent = 'Select a state';
            error('Choose a valid state using the selector or return to the states directory.');
            groups.forEach(g => message(g, 'Select a state to view information.'));
            byId('demographics-source').hidden = true;
            return;
        }
        byId('state-code').textContent = code;
        // Requests run concurrently and each section can succeed independently.
        const stateTask = getJSON(apiUrl(root.dataset.statesApi, code));
        const demoTask = getJSON(apiUrl(root.dataset.demographicsApi, null, { state: code }));
        await Promise.allSettled([
            stateTask.then(data => {
                if (!data.state || !Array.isArray(data.members)) throw new Error('Unexpected state response');
                byId('state-name').textContent = data.state.name || code;
                renderStateFlag(data.state.code || code, data.state.name);
                const senators = data.members.filter(m => String(m.chamber).toLowerCase() === 'senate');
                const house = data.members.filter(m => String(m.chamber).toLowerCase() === 'house').sort((a, b) => Number(a.district_number ?? Infinity) - Number(b.district_number ?? Infinity));
                byId('senator-count').textContent = senators.length;
                byId('rep-count').textContent = house.length;
                renderMembers('senators-list', senators, 'Senate');
                renderMembers('representatives-list', house, 'House');
                status.hidden = true;
            }).catch(err => {
                byId('state-name').textContent = code;
                error('Unable to load congressional information. Please refresh or select another state.');
                message(byId('senators-list'), 'Senator information unavailable.');
                message(byId('representatives-list'), 'House information unavailable.');
                console.error('NCAPA state:', err);
            }),
            demoTask.then(renderDemographics).catch(err => {
                message(byId('demographics-list'), 'Unable to load demographic data.');
                byId('demographics-source').hidden = true;
                console.warn('NCAPA demographics:', err);
            })
        ]);

        function renderStateFlag(stateCode, stateName) {
            const badge = byId('state-code');
            const code = stateCode.toLowerCase();

            badge.textContent = stateCode.toUpperCase();

            const territories = ['pr', 'gu', 'vi', 'as', 'mp'];

            const flagCode = territories.includes(code)
                ? code
                : `us-${code}`;

            const flag = document.createElement('img');

            flag.alt = `${stateName} flag`;
            flag.className = 'state-flag';

            flag.onload = () => {
                badge.replaceChildren(flag);
            };

            flag.src = `https://flagcdn.com/w550/${flagCode}.png`;
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadState);
    else loadState();
})();
