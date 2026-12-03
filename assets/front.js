(() => {
    'use strict';
    const { __ } = wp.i18n, E = bytaria_dpqc_engine, U = globalThis.bytaria_dpqc_units || {};
    let serial = 0;
    function el(tag, text, cls) {
        let e = document.createElement(tag);
        if (text !== undefined)
            e.textContent = text;
        if (cls)
            e.className = cls;
        return e;
    }
    function detail(parent, s, result, money) {
        parent.replaceChildren();
        for (const m of result.measurements) {
            const r = el('div', undefined, 'bd-detail-line');
            r.append(el('span', m.label), el('strong', (m.value === null ? '—' : new Intl.NumberFormat(undefined, { maximumFractionDigits: 6 }).format(m.value)) + (m.unit ? ' ' + m.unit : '')));
            parent.append(r);
        }
        if (s.show_breakdown !== false && result.parts.length > 1 && result.parts.some(p => p.show)) {
            parent.append(el('h4', __('Price breakdown', 'bytaria-dynamic-price-quote-calculator')));
            for (const p of result.parts.filter(p => p.show)) {
                const r = el('div', undefined, 'bd-detail-line'), label = el('span', p.name || __('Pricing rule', 'bytaria-dynamic-price-quote-calculator'));
                if (p.description)
                    label.append(el('small', p.description));
                r.append(label, el('strong', money(p.amount)));
                parent.append(r);
            }
            if (result.parts.some(p => !p.show))
                parent.append(el('small', __('Total includes additional pricing components.', 'bytaria-dynamic-price-quote-calculator')));
        }
    }
    function btn(label, fn) {
        let b = el('button', label, 'bd-button');
        b.type = 'button';
        b.addEventListener('click', fn);
        return b;
    }
    for (const root of document.querySelectorAll('.bytaria-dpqc')) {
        const c = JSON.parse(root.dataset.config), items = [], money = n => new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' ' + c.currency;
        root.style.setProperty('--bd-accent', c.accent);
        root.classList.add('bd-layout-' + c.presentation, 'bd-density-' + c.density);
        if (c.equal_cards)
            root.classList.add('bd-equal');
        if (c.align_actions)
            root.classList.add('bd-align');
        root.style.setProperty('--bd-desktop', c.desktop);
        root.style.setProperty('--bd-tablet', c.tablet);
        root.style.maxWidth = c.width + 'px';
        const primary = el('div', undefined, 'bd-primary'), extra = el('div', undefined, 'bd-extras');
        root.append(primary);
        const picker = el('select');
        picker.setAttribute('aria-label', __('Select service', 'bytaria-dynamic-price-quote-calculator'));
        if (c.presentation === 'dropdown')
            root.prepend(picker);
        const primaryCards = [];
        const basket = el('section', undefined, 'bd-basket'), rows = el('div'), summary = el('div');
        basket.append(el('h3', c.estimate_label || __('Your estimate', 'bytaria-dynamic-price-quote-calculator')), rows, summary);
        const notification = el('div', undefined, 'bd-notification');
        notification.setAttribute('role', 'status');
        notification.setAttribute('aria-atomic', 'true');
        root.append(notification);
        let notificationTimer;
        function confirmAddition() {
            clearTimeout(notificationTimer);
            notification.textContent = __('Added to estimate', 'bytaria-dynamic-price-quote-calculator');
            notification.classList.add('bd-notification-visible');
            notificationTimer = setTimeout(() => {
                notification.classList.remove('bd-notification-visible');
                notification.textContent = '';
            }, 3000);
        }
        function update() {
            rows.replaceChildren();
            items.forEach((item, i) => {
                let r = el('div', undefined, 'bd-line bd-entry-header');
                const label = el('div', undefined, 'bd-entry-label');
                label.append(el('strong', item.name), el('small', item.mergeable ? (item.quantity || __('Quantity', 'bytaria-dynamic-price-quote-calculator')) + ': ' + item.count + (item.baseDetails ? ' · ' + item.baseDetails : '') : item.details));
                r.append(label, el('strong', money(item.price), 'bd-entry-price'), btn(__('Remove', 'bytaria-dynamic-price-quote-calculator'), () => {
                    items.splice(i, 1);
                    update();
                }));
                const details = el('div', undefined, 'bd-breakdown');
                detail(details, item.service, item.result, money);
                const entry = el('div', undefined, 'bd-estimate-entry');
                entry.append(r, details);
                rows.append(entry);
            });
            let x = E.totals(items.map(i => i.price), c);
            summary.replaceChildren();
            for (const [label, n] of [['Subtotal', x.subtotal], ['Minimum adjustment', x.adjustment], ['Net', x.net], ['Tax', x.tax], ['Total', x.total]]) {
                if (label === 'Minimum adjustment' && !n || ['Net', 'Tax'].includes(label) && c.tax_mode === 'none')
                    continue;
                if (c.tax_mode !== 'none' && ((c.tax_display === 'exclusive' && ['Tax', 'Total'].includes(label)) || (c.tax_display === 'inclusive' && ['Net', 'Tax'].includes(label))))
                    continue;
                let r = el('div', undefined, 'bd-line' + (label === 'Total' ? ' bd-total' : ''));
                r.append(el('span', label === 'Tax' ? (c.tax_name || __('Tax', 'bytaria-dynamic-price-quote-calculator')) + ' (' + c.tax_rate + '%)' : label === 'Minimum adjustment' ? (c.minimum_name || __('Minimum adjustment', 'bytaria-dynamic-price-quote-calculator')) : ({ Subtotal: __('Subtotal', 'bytaria-dynamic-price-quote-calculator'), Net: __('Net', 'bytaria-dynamic-price-quote-calculator'), Total: __('Total', 'bytaria-dynamic-price-quote-calculator') })[label]), el('strong', money(n)));
                summary.append(r);
            }
        }
        for (const [serviceIndex, s] of c.services.entries()) {
            const card = el('section', undefined, 'bd-card'), form = el('form'), g = el('div', undefined, 'bd-grid'), inputs = Object.create(null), live = el('output'), status = el('p'), breakdown = el('div', undefined, 'bd-breakdown');
            status.setAttribute('role', 'status');
            card.append(el('h3', s.name));
            if (s.description)
                card.append(el('p', s.description));
            card.append(form);
            form.append(g);
            for (const f of s.fields) {
                let w = el('div', undefined, 'bd-field'), id = 'bd-' + (++serial), label = el('label', f.label + ((f.unit || U[f.from]?.symbol) ? ' (' + (f.unit || U[f.from].symbol) + ')' : ''));
                label.htmlFor = id;
                w.append(label);
                let a = [];
                if (f.type === 'radio') {
                    for (const o of f.options) {
                        let l = el('label', o.label), i = el('input');
                        i.type = 'radio';
                        i.name = id;
                        i.value = o.value;
                        i.required = f.required;
                        i.checked = String(o.value) === String(f.default);
                        i.defaultChecked = i.checked;
                        l.prepend(i);
                        w.append(l);
                        a.push(i);
                    }
                }
                else {
                    let i = el(f.type === 'dropdown' ? 'select' : 'input');
                    i.id = id;
                    i.required = f.required;
                    if (f.type === 'dropdown') {
                        let blank = el('option', __('Select', 'bytaria-dynamic-price-quote-calculator'));
                        blank.value = '';
                        i.append(blank);
                        for (const o of f.options) {
                            let opt = el('option', o.label);
                            opt.value = o.value;
                            i.append(opt);
                        }
                        i.value = f.default;
                        Array.from(i.options).forEach(o => o.defaultSelected = o.selected);
                    }
                    else if (f.type === 'checkbox') {
                        i.type = 'checkbox';
                        i.value = f.options[0]?.value ?? 1;
                        i.checked = f.default === '1';
                        i.defaultChecked = i.checked;
                    }
                    else {
                        i.type = f.type === 'text' ? 'text' : 'number';
                        i.value = f.default !== '' ? f.default : f.type === 'quantity' ? 1 : '';
                        i.defaultValue = i.value;
                        if (i.type === 'number') {
                            i.step = f.step > 0 ? f.step : 'any';
                            if (f.min !== null)
                                i.min = f.min;
                            if (f.max !== null)
                                i.max = f.max;
                            if (f.type === 'quantity' && (f.min === null || f.min < 0))
                                i.min = 0;
                        }
                    }
                    w.append(i);
                    a.push(i);
                }
                inputs[f.id] = a;
                if (f.help)
                    w.append(el('small', f.help));
                g.append(w);
            }
            function read() {
                let v = Object.create(null), details = [];
                for (const f of s.fields) {
                    let a = inputs[f.id], i = a[0], value = f.type === 'radio' ? (a.find(x => x.checked)?.value ?? '') : f.type === 'checkbox' ? (i.checked ? i.value : '0') : i.value;
                    v[f.id] = value;
                    details.push(f.label + ': ' + (['radio', 'dropdown', 'checkbox'].includes(f.type) ? (f.options.find(o => String(o.value) === value)?.label ?? value) : value) + ((f.unit || U[f.from]?.symbol) ? ' ' + (f.unit || U[f.from].symbol) : ''));
                }
                return { v, details: details.join(', ') };
            }
            function calculate() {
                try {
                    const { v } = read();
                    if (!form.checkValidity())
                        throw Error(__('Complete valid field values.', 'bytaria-dynamic-price-quote-calculator'));
                    const result = E.breakdown(s, v, U);
                    live.textContent = money(result.total);
                    detail(breakdown, s, result, money);
                    status.textContent = '';
                    return result;
                }
                catch (e) {
                    breakdown.replaceChildren();
                    live.textContent = '—';
                    status.textContent = __('Check inputs or pricing configuration.', 'bytaria-dynamic-price-quote-calculator');
                    return null;
                }
            }
            const addLabel = c.add_label || __('Add to estimate', 'bytaria-dynamic-price-quote-calculator');
            let confirmationTimer;
            const add = btn(addLabel, () => {
                if (!form.reportValidity())
                    return;
                let n = calculate();
                if (n === null)
                    return;
                const data = read(), q = s.fields.find(f => f.type === 'quantity'), key = JSON.stringify([serviceIndex, ...s.fields.filter(f => f !== q).map(f => data.v[f.id])]), existing = (q || !s.fields.length) && !(s.measurements || []).length ? items.find(i => i.key === key) : null;
                if (existing) {
                    existing.count += q ? Number(data.v[q.id]) : 1;
                    existing.price += n.total;
                    n.parts.forEach((p, i) => existing.result.parts[i].amount += p.amount);
                }
                else
                    items.push({ key, name: s.name, details: data.details, price: n.total, count: q ? Number(data.v[q.id]) : 1, quantity: q?.label, baseDetails: s.fields.filter(f => f !== q).map(f => f.label + ': ' + data.v[f.id]).join(', '), result: n, service: s, mergeable: !!q || !s.fields.length });
                update();
                clearTimeout(confirmationTimer);
                add.textContent = __('Added', 'bytaria-dynamic-price-quote-calculator');
                add.classList.add('bd-added');
                confirmAddition();
                confirmationTimer = setTimeout(() => {
                    add.textContent = addLabel;
                    add.classList.remove('bd-added');
                }, 2000);
            });
            const actions = el('div', undefined, 'bd-actions');
            const clear = btn(c.clear_label || __('Clear', 'bytaria-dynamic-price-quote-calculator'), () => {
                form.reset();
                calculate();
            });
            clear.classList.add('bd-secondary');
            actions.append(live, add, clear);
            form.append(breakdown, actions, status);
            form.addEventListener('submit', e => {
                e.preventDefault();
                add.click();
            });
            form.addEventListener('input', calculate);
            if (s.fields.length) {
                primary.append(card);
                primaryCards.push(card);
                const opt = el('option', s.name);
                opt.value = String(primaryCards.length - 1);
                picker.append(opt);
            }
            else {
                card.classList.add('bd-extra');
                extra.append(card);
            }
            calculate();
        }
        if (c.presentation === 'dropdown') {
            const select = () => primaryCards.forEach((card, i) => card.hidden = i !== Number(picker.value));
            picker.addEventListener('change', select);
            select();
            if (!primaryCards.length)
                picker.hidden = true;
        }
        if (extra.children.length) {
            if (c.extras === 'collapsed') {
                const details = el('details');
                details.append(el('summary', __('Additional services', 'bytaria-dynamic-price-quote-calculator')), extra);
                root.append(details);
            }
            else
                root.append(extra);
        }
        root.append(basket);
        update();
    }
})();
