(() => {
    'use strict';
    const host = document.getElementById('bytaria-dpqc-editor'), store = document.getElementById('bytaria-dpqc-data');
    if (!host || !store)
        return;
    const { __, sprintf } = wp.i18n, c = JSON.parse(store.value), units = globalThis.bytaria_dpqc_units || {};
    function el(tag, text, cls) {
        const e = document.createElement(tag);
        if (text)
            e.textContent = text;
        if (cls)
            e.className = cls;
        return e;
    }
    function sync() {
        store.value = JSON.stringify(c);
    }
    function button(parent, label, fn) {
        let b = el('button', label, 'button');
        b.type = 'button';
        b.addEventListener('click', () => {
            fn();
            sync();
            render();
        });
        parent.append(b);
    }
    function field(parent, obj, key, label, type = 'text', choices = null) {
        let wrap = el('label', label, 'bd-field'), input = el(choices ? 'select' : 'input');
        if (choices) {
            for (const [v, l] of choices) {
                const o = el('option', l);
                o.value = v;
                input.append(o);
            }
        }
        else {
            input.type = type;
            if (type === 'number')
                input.step = 'any';
        }
        if (type === 'checkbox')
            input.checked = obj[key] === undefined && ['enabled', 'show', 'show_breakdown'].includes(key) ? true : !!obj[key];
        else
            input.value = obj[key] ?? '';
        input.addEventListener('input', () => {
            obj[key] = type === 'checkbox' ? input.checked : input.value;
            sync();
        });
        if (choices)
            input.addEventListener('change', render);
        wrap.append(input);
        parent.append(wrap);
        return input;
    }
    const expansion = new WeakMap(), expansionKey = 'bytaria-dpqc-admin-expansion:' + location.pathname + ':v2';
    function items() {
        return c.services.map(s => [s, ...(s.measurements || []), ...s.fields, ...s.rules]);
    }
    function shape() {
        return c.services.map(s => [(s.measurements || []).length, s.fields.length, s.rules.length]);
    }
    function rememberExpansion() {
        try {
            sessionStorage.setItem(expansionKey, JSON.stringify({ shape: shape(), open: items().map(row => row.map(obj => expansion.get(obj) === true)) }));
        }
        catch (e) {
        }
    }
    try {
        const saved = JSON.parse(sessionStorage.getItem(expansionKey));
        if (saved && JSON.stringify(saved.shape) === JSON.stringify(shape()))
            items().forEach((row, i) => row.forEach((obj, j) => expansion.set(obj, saved.open?.[i]?.[j] === true)));
    }
    catch (e) {
    }
    function captureExpansion() {
        host.querySelectorAll('details').forEach(d => {
            if (d.bdObject)
                expansion.set(d.bdObject, d.open);
        });
    }
    function card(parent, title, obj) {
        let d = el('details', null, 'bd-card');
        d.open = expansion.get(obj) ?? false;
        d.append(el('summary', title));
        d.bdObject = obj;
        d.addEventListener('toggle', () => {
            if (!host.contains(d))
                return;
            expansion.set(obj, d.open);
            rememberExpansion();
        });
        parent.append(d);
        return d;
    }
    function group(p) {
        let g = el('div', null, 'bd-grid');
        p.append(g);
        return g;
    }
    const copy = document.getElementById('bd-copy-shortcode'), copyStatus = document.getElementById('bd-copy-status');
    if (copy && copyStatus)
        copy.addEventListener('click', async () => {
            const code = document.getElementById('bd-shortcode-value');
            try {
                await navigator.clipboard.writeText(code.textContent);
                copyStatus.textContent = __('Shortcode copied.', 'bytaria-dynamic-price-quote-calculator');
            }
            catch (e) {
                const range = document.createRange();
                range.selectNodeContents(code);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                copyStatus.textContent = __('Copy the selected shortcode manually.', 'bytaria-dynamic-price-quote-calculator');
            }
        });
    const tabKey = 'bytaria-dpqc-admin-tab:' + location.pathname;
    let active = 'general';
    try {
        const saved = sessionStorage.getItem(tabKey);
        if (['general', 'services', 'layout', 'appearance', 'help'].includes(saved))
            active = saved;
    }
    catch (e) {
    }
    function appendOpen(items, item) {
        items.push(item);
        expansion.set(item, true);
    }
    function render() {
        captureExpansion();
        host.replaceChildren();
        const nav = el('div', null, 'bd-tabs');
        nav.setAttribute('aria-label', __('Calculator sections', 'bytaria-dynamic-price-quote-calculator'));
        host.append(nav);
        const panels = {};
        for (const [key, label, icon] of [['general', __('General', 'bytaria-dynamic-price-quote-calculator'), 'admin-settings'], ['services', __('Services', 'bytaria-dynamic-price-quote-calculator'), 'screenoptions'], ['layout', __('Layout', 'bytaria-dynamic-price-quote-calculator'), 'layout'], ['appearance', __('Appearance', 'bytaria-dynamic-price-quote-calculator'), 'admin-appearance'], ['help', __('Help', 'bytaria-dynamic-price-quote-calculator'), 'editor-help']]) {
            const b = el('button', null, 'bd-tab');
            b.type = 'button';
            const glyph = el('span', null, 'dashicons dashicons-' + icon);
            glyph.setAttribute('aria-hidden', 'true');
            b.append(glyph, document.createTextNode(label));
            b.setAttribute('aria-pressed', String(active === key));
            b.addEventListener('click', () => {
                active = key;
                try {
                    sessionStorage.setItem(tabKey, key);
                }
                catch (e) {
                }
                for (const [k, p] of Object.entries(panels))
                    p.hidden = k !== key;
                for (const tab of nav.children)
                    tab.setAttribute('aria-pressed', String(tab === b));
            });
            nav.append(b);
            const panel = el('section', null, 'bd-panel');
            panel.hidden = active !== key;
            panel.append(el('h2', label));
            panels[key] = panel;
            host.append(panel);
        }
        const g = group(panels.general);
        field(g, c, 'currency', __('Currency symbol', 'bytaria-dynamic-price-quote-calculator'));
        field(g, c, 'tax_mode', __('Tax mode', 'bytaria-dynamic-price-quote-calculator'), 'text', [['none', __('None', 'bytaria-dynamic-price-quote-calculator')], ['exclusive', __('Add tax', 'bytaria-dynamic-price-quote-calculator')], ['inclusive', __('Tax included', 'bytaria-dynamic-price-quote-calculator')]]);
        field(g, c, 'tax_name', __('Tax name', 'bytaria-dynamic-price-quote-calculator'));
        field(g, c, 'tax_rate', __('Tax rate (%)', 'bytaria-dynamic-price-quote-calculator'), 'number');
        field(g, c, 'tax_display', __('Customer price display', 'bytaria-dynamic-price-quote-calculator'), 'text', [['exclusive', __('Excluding tax', 'bytaria-dynamic-price-quote-calculator')], ['inclusive', __('Including tax', 'bytaria-dynamic-price-quote-calculator')], ['both', __('Show both', 'bytaria-dynamic-price-quote-calculator')]]);
        field(g, c, 'minimum_enabled', __('Enable minimum charge', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
        field(g, c, 'minimum_name', __('Minimum charge name', 'bytaria-dynamic-price-quote-calculator'));
        field(g, c, 'minimum', __('Minimum estimate amount', 'bytaria-dynamic-price-quote-calculator'), 'number');
        const l = group(panels.layout);
        field(l, c, 'presentation', __('Service presentation', 'bytaria-dynamic-price-quote-calculator'), 'text', [['stacked', __('Stacked', 'bytaria-dynamic-price-quote-calculator')], ['grid', __('Grid', 'bytaria-dynamic-price-quote-calculator')], ['dropdown', __('Dropdown', 'bytaria-dynamic-price-quote-calculator')]]);
        field(l, c, 'desktop', __('Desktop columns', 'bytaria-dynamic-price-quote-calculator'), 'text', [2, 3, 4].map(n => [String(n), String(n)]));
        field(l, c, 'tablet', __('Tablet columns', 'bytaria-dynamic-price-quote-calculator'), 'text', [1, 2].map(n => [String(n), String(n)]));
        field(l, c, 'equal_cards', __('Equal-height cards', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
        field(l, c, 'align_actions', __('Align action buttons to bottom', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
        field(l, c, 'extras', __('Additional services', 'bytaria-dynamic-price-quote-calculator'), 'text', [['visible', __('Always visible', 'bytaria-dynamic-price-quote-calculator')], ['collapsed', __('Collapsible section', 'bytaria-dynamic-price-quote-calculator')]]);
        field(l, c, 'density', __('Calculator density', 'bytaria-dynamic-price-quote-calculator'), 'text', [['comfortable', __('Comfortable', 'bytaria-dynamic-price-quote-calculator')], ['compact', __('Compact', 'bytaria-dynamic-price-quote-calculator')]]);
        field(l, c, 'width', __('Maximum width (px)', 'bytaria-dynamic-price-quote-calculator'), 'number');
        const a = group(panels.appearance);
        const colour = field(a, c, 'accent', __('Accent colour (HEX)', 'bytaria-dynamic-price-quote-calculator'));
        colour.required = true;
        colour.pattern = '#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}';
        const swatch = el('input');
        swatch.type = 'color';
        swatch.setAttribute('aria-label', __('Choose accent colour', 'bytaria-dynamic-price-quote-calculator'));
        const fullHex = v => v.length === 4 ? '#' + v.slice(1).split('').map(x => x + x).join('') : v;
        swatch.value = fullHex(c.accent);
        colour.parentElement.append(swatch);
        colour.addEventListener('input', () => {
            if (colour.checkValidity())
                swatch.value = fullHex(colour.value);
        });
        swatch.addEventListener('input', () => {
            colour.value = swatch.value;
            c.accent = swatch.value;
            sync();
        });
        field(a, c, 'estimate_label', __('Estimate heading', 'bytaria-dynamic-price-quote-calculator'));
        field(a, c, 'add_label', __('Add to estimate label', 'bytaria-dynamic-price-quote-calculator'));
        field(a, c, 'clear_label', __('Clear label', 'bytaria-dynamic-price-quote-calculator'));
        c.services.forEach((s, si) => {
            let d = card(panels.services, s.name || __('Service', 'bytaria-dynamic-price-quote-calculator'), s);
            field(d, s, 'name', __('Service name', 'bytaria-dynamic-price-quote-calculator'));
            field(d, s, 'description', __('Service description', 'bytaria-dynamic-price-quote-calculator'));
            field(d, s, 'show_breakdown', __('Show pricing breakdown', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
            s.measurements ??= [];
            s.measurements.forEach((m, mi) => {
                let p = card(d, m.label || __('Calculated measurement', 'bytaria-dynamic-price-quote-calculator'), m), g = group(p);
                field(g, m, 'label', __('Measurement label', 'bytaria-dynamic-price-quote-calculator'));
                field(g, m, 'formula', __('Measurement formula', 'bytaria-dynamic-price-quote-calculator'));
                field(g, m, 'unit', __('Display unit', 'bytaria-dynamic-price-quote-calculator'));
                field(g, m, 'show', __('Show measurement', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
                button(p, __('Remove measurement', 'bytaria-dynamic-price-quote-calculator'), () => s.measurements.splice(mi, 1));
            });
            button(d, __('Add calculated measurement', 'bytaria-dynamic-price-quote-calculator'), () => appendOpen(s.measurements, { label: '', formula: '', unit: '', show: true }));
            s.fields.forEach((f, fi) => {
                let p = card(d, f.label || __('Field', 'bytaria-dynamic-price-quote-calculator'), f), g = group(p);
                p.classList.add('bd-input-card');
                field(g, f, 'id', __('Field ID', 'bytaria-dynamic-price-quote-calculator'));
                field(g, f, 'label', __('Label', 'bytaria-dynamic-price-quote-calculator'));
                field(g, f, 'type', __('Field type', 'bytaria-dynamic-price-quote-calculator'), 'text', [['number', __('Number', 'bytaria-dynamic-price-quote-calculator')], ['quantity', __('Quantity', 'bytaria-dynamic-price-quote-calculator')], ['dropdown', __('Dropdown', 'bytaria-dynamic-price-quote-calculator')], ['radio', __('Radio', 'bytaria-dynamic-price-quote-calculator')], ['checkbox', __('Checkbox', 'bytaria-dynamic-price-quote-calculator')], ['text', __('Text', 'bytaria-dynamic-price-quote-calculator')]]);
                field(g, f, 'required', __('Required', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
                field(g, f, 'help', __('Help text', 'bytaria-dynamic-price-quote-calculator'));
                field(g, f, 'default', __('Default value', 'bytaria-dynamic-price-quote-calculator'));
                if (['number', 'quantity'].includes(f.type)) {
                    for (const k of ['min', 'max', 'step', 'unit'])
                        field(g, f, k, ({ min: __('Minimum', 'bytaria-dynamic-price-quote-calculator'), max: __('Maximum', 'bytaria-dynamic-price-quote-calculator'), step: __('Step', 'bytaria-dynamic-price-quote-calculator'), unit: __('Display unit', 'bytaria-dynamic-price-quote-calculator') })[k], k === 'unit' ? 'text' : 'number');
                    let choices = [['', __('None', 'bytaria-dynamic-price-quote-calculator')], ...Object.entries(units).map(([k, v]) => [k, v.label + ' (' + v.symbol + ')'])];
                    field(g, f, 'from', __('Input unit', 'bytaria-dynamic-price-quote-calculator'), 'text', choices);
                    field(g, f, 'to', __('Pricing unit', 'bytaria-dynamic-price-quote-calculator'), 'text', choices);
                    p.append(el('p', __('Display unit labels the input. Input unit is entered by the customer; pricing unit is used in calculations.', 'bytaria-dynamic-price-quote-calculator')));
                }
                if (['dropdown', 'radio', 'checkbox'].includes(f.type)) {
                    f.options.forEach((o, oi) => {
                        let h = group(p);
                        field(h, o, 'label', __('Option label', 'bytaria-dynamic-price-quote-calculator'));
                        field(h, o, 'value', __('Numeric value', 'bytaria-dynamic-price-quote-calculator'), 'number');
                        button(h, __('Remove option', 'bytaria-dynamic-price-quote-calculator'), () => f.options.splice(oi, 1));
                    });
                    button(p, __('Add option', 'bytaria-dynamic-price-quote-calculator'), () => f.options.push({ label: '', value: 1 }));
                }
                button(p, __('Remove field', 'bytaria-dynamic-price-quote-calculator'), () => s.fields.splice(fi, 1));
            });
            button(d, __('Add field', 'bytaria-dynamic-price-quote-calculator'), () => {
                let i = 1;
                while (s.fields.some(f => f.id === 'field_' + i))
                    i++;
                appendOpen(s.fields, { id: 'field_' + i, label: '', type: 'number', required: false, help: '', default: '', unit: '', from: '', to: '', min: '', max: '', step: '', options: [] });
            });
            s.rules.forEach((r, ri) => {
                let p = card(d, r.name || __('Pricing rule', 'bytaria-dynamic-price-quote-calculator'), r), g = group(p);
                p.classList.add('bd-pricing-card');
                field(g, r, 'name', __('Rule name', 'bytaria-dynamic-price-quote-calculator'));
                field(g, r, 'show', __('Show rule in breakdown', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
                field(g, r, 'description', __('Customer-facing description', 'bytaria-dynamic-price-quote-calculator'));
                field(g, r, 'type', __('Rule type', 'bytaria-dynamic-price-quote-calculator'), 'text', [['fixed', __('Fixed amount', 'bytaria-dynamic-price-quote-calculator')], ['field_rate', __('Field × rate', 'bytaria-dynamic-price-quote-calculator')], ['formula', __('Formula', 'bytaria-dynamic-price-quote-calculator')]]);
                if (r.type === 'formula') {
                    field(g, r, 'enabled', __('Enable formula', 'bytaria-dynamic-price-quote-calculator'), 'checkbox');
                    field(g, r, 'formula', __('Formula', 'bytaria-dynamic-price-quote-calculator'));
                    const preview = group(p), previewInputs = Object.create(null);
                    p.insertBefore(el('p', __('Preview field values in pricing units', 'bytaria-dynamic-price-quote-calculator')), preview);
                    for (const f of s.fields.filter(f => f.type !== 'text')) {
                        const w = el('label', (f.label || f.id) + ' [' + f.id + ']', 'bd-field'), i = el('input');
                        i.type = 'number';
                        i.step = 'any';
                        let n = Number(f.default || 1);
                        try {
                            n = bytaria_dpqc_engine.convert(n, f.from, f.to, units);
                        }
                        catch (e) {
                        }
                        i.value = Number.isFinite(n) ? n : 1;
                        w.append(i);
                        preview.append(w);
                        previewInputs[f.id] = i;
                    }
                    const result = el('output');
                    result.setAttribute('aria-live', 'polite');
                    const test = el('button', __('Test formula', 'bytaria-dynamic-price-quote-calculator'), 'button');
                    test.type = 'button';
                    test.onclick = () => {
                        try {
                            const values = Object.create(null);
                            for (const [id, i] of Object.entries(previewInputs)) {
                                if (i.value === '' || !Number.isFinite(i.valueAsNumber))
                                    throw Error('value');
                                values[id] = i.valueAsNumber;
                            }
                            result.textContent = String(bytaria_dpqc_engine.formula(r.formula, values));
                        }
                        catch (e) {
                            result.textContent = ({ zero: __('Division by zero.', 'bytaria-dynamic-price-quote-calculator'), field: __('Unknown field or invalid field value.', 'bytaria-dynamic-price-quote-calculator'), parenthesis: __('Unbalanced parentheses.', 'bytaria-dynamic-price-quote-calculator'), value: __('Enter valid preview values.', 'bytaria-dynamic-price-quote-calculator'), 'formula length': __('Formula is too long.', 'bytaria-dynamic-price-quote-calculator') })[e.message] || __('Invalid formula. Use bracketed field IDs and arithmetic operators.', 'bytaria-dynamic-price-quote-calculator');
                        }
                    };
                    p.append(test, result);
                    p.append(el('p', s.fields.filter(f => f.type !== 'text').map(f => '[' + f.id + ']').join(' · ')));
                }
                else {
                    field(g, r, 'rate', __('Amount / rate', 'bytaria-dynamic-price-quote-calculator'), 'number');
                    if (r.type === 'field_rate')
                        field(g, r, 'field', __('Source field', 'bytaria-dynamic-price-quote-calculator'), 'text', [['', __('Select field', 'bytaria-dynamic-price-quote-calculator')], ...s.fields.filter(f => f.type !== 'text').map(f => [f.id, f.label || f.id])]);
                }
                button(p, __('Remove rule', 'bytaria-dynamic-price-quote-calculator'), () => s.rules.splice(ri, 1));
            });
            button(d, __('Add pricing rule', 'bytaria-dynamic-price-quote-calculator'), () => appendOpen(s.rules, { name: '', enabled: true, type: 'fixed', rate: 0, field: '', formula: '' }));
            button(d, __('Remove service', 'bytaria-dynamic-price-quote-calculator'), () => {
                if (confirm(__('Remove this service?', 'bytaria-dynamic-price-quote-calculator')))
                    c.services.splice(si, 1);
            });
        });
        button(panels.services, __('Add service', 'bytaria-dynamic-price-quote-calculator'), () => appendOpen(c.services, { name: '', fields: [], rules: [] }));
        panels.help.append(el('p', __('Configure your services, save the calculator, and place this shortcode on a page.', 'bytaria-dynamic-price-quote-calculator')), el('code', '[bytaria_dpqc]'), el('p', __('Verify your prices against your business rules before publishing.', 'bytaria-dynamic-price-quote-calculator')));
        panels.help.append(el('p', __('Pricing calculations run in the browser. Hidden breakdown components are not confidential. Do not enter confidential pricing information.', 'bytaria-dynamic-price-quote-calculator')));
        panels.help.append(el('h3', __('Formula syntax', 'bytaria-dynamic-price-quote-calculator')), el('p', __('Use field IDs in square brackets, arithmetic operators and parentheses. Pricing formulas return an amount; calculated measurements display information without changing the price.', 'bytaria-dynamic-price-quote-calculator')), el('code', '[width] * [height] * 12'), el('p', __('Use the formula preview to test values in pricing units before saving.', 'bytaria-dynamic-price-quote-calculator')));
        const support = el('a', __('Open the support forum', 'bytaria-dynamic-price-quote-calculator'));
        support.href = 'https://wordpress.org/support/plugin/bytaria-dynamic-price-quote-calculator/';
        panels.help.append(el('h3', __('Report a bug', 'bytaria-dynamic-price-quote-calculator')), el('p', __('Report reproducible issues in the WordPress support forum. Include the plugin version, steps to reproduce and expected behaviour. Do not share passwords or private customer data.', 'bytaria-dynamic-price-quote-calculator')), support);
        sync();
        rememberExpansion();
    }
    const form = host.closest('form');
    const error = el('p', null, 'notice notice-error');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    host.before(error);
    if (form)
        form.addEventListener('submit', e => {
            try {
                error.hidden = true;
                for (const s of c.services) {
                    let ids = new Set(), v = Object.create(null);
                    for (const f of s.fields) {
                        if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(f.id) || ids.has(f.id))
                            throw Error(__('Field IDs must be unique and valid.', 'bytaria-dynamic-price-quote-calculator'));
                        ids.add(f.id);
                        if (f.type !== 'text')
                            v[f.id] = 1;
                        if ((f.from || f.to) && (!units[f.from] || !units[f.to] || units[f.from].family !== units[f.to].family))
                            throw Error(__('Choose compatible units.', 'bytaria-dynamic-price-quote-calculator'));
                    }
                    if (s.fields.filter(f => f.type === 'quantity').length > 1)
                        throw Error(__('Use one quantity field per service.', 'bytaria-dynamic-price-quote-calculator'));
                    for (const m of s.measurements || []) {
                        try {
                            bytaria_dpqc_engine.formula(m.formula, v);
                        }
                        catch (e) {
                            if (e.message !== 'zero')
                                throw Error(sprintf(/* translators: %s: Name of the configured rule or measurement. */ __('Invalid measurement formula: %s', 'bytaria-dynamic-price-quote-calculator'), m.label));
                        }
                    }
                    for (const r of s.rules) {
                        if (r.type === 'formula' && r.enabled !== false) {
                            try {
                                bytaria_dpqc_engine.formula(r.formula, v);
                            }
                            catch (e) {
                                if (e.message !== 'zero')
                                    throw Error(sprintf(/* translators: %s: Name of the configured rule or measurement. */ __('Invalid pricing formula. Use bracketed field IDs, for example [width] * [height]: %s', 'bytaria-dynamic-price-quote-calculator'), r.name));
                            }
                        }
                        if (r.type === 'field_rate' && !Object.prototype.hasOwnProperty.call(v, r.field))
                            throw Error(__('Select a numeric source field.', 'bytaria-dynamic-price-quote-calculator'));
                    }
                }
                sync();
                captureExpansion();
                rememberExpansion();
            }
            catch (err) {
                e.preventDefault();
                error.textContent = err.message;
                error.hidden = false;
                error.scrollIntoView({ block: 'center' });
            }
        });
    window.addEventListener('pagehide', () => {
        captureExpansion();
        rememberExpansion();
    });
    render();
})();
