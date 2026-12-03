(function (root) {
    'use strict';
    function formula(expression, values) {
        const s = String(expression);
        if (s.length > 500)
            throw Error('formula length');
        const tokens = s.match(/\[[a-zA-Z_][a-zA-Z0-9_-]*\]|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[()+*/-]/g) || [];
        if (tokens.length > 200 || tokens.join('') !== s.replace(/\s+/g, '') || !tokens.length)
            throw Error('formula');
        let i = 0;
        function atom() {
            let t = tokens[i++];
            if (t === '+' || t === '-')
                return (t === '-' ? -1 : 1) * atom();
            if (t === '(') {
                let n = sum();
                if (tokens[i++] !== ')')
                    throw Error('parenthesis');
                return n;
            }
            if (t && t[0] === '[') {
                let k = t.slice(1, -1);
                if (!Object.prototype.hasOwnProperty.call(values, k) || !Number.isFinite(values[k]))
                    throw Error('field');
                return values[k];
            }
            if (!t || !Number.isFinite(Number(t)))
                throw Error('number');
            return Number(t);
        }
        function product() {
            let n = atom();
            while (['*', '/'].includes(tokens[i])) {
                let op = tokens[i++], r = atom();
                if (op === '/' && r === 0)
                    throw Error('zero');
                n = op === '*' ? n * r : n / r;
            }
            return n;
        }
        function sum() {
            let n = product();
            while (['+', '-'].includes(tokens[i])) {
                let op = tokens[i++], r = product();
                n = op === '+' ? n + r : n - r;
            }
            return n;
        }
        let n = sum();
        if (i !== tokens.length || !Number.isFinite(n))
            throw Error('formula');
        return n;
    }
    function convert(n, from, to, units) {
        if (!from && !to)
            return n;
        const a = units[from], b = units[to];
        if (!a || !b || a.family !== b.family)
            throw Error('unit');
        if (from === to)
            return n;
        if (a.family === 'temperature') {
            const k = from === 'celsius' ? n + 273.15 : from === 'fahrenheit' ? (n - 32) * 5 / 9 + 273.15 : n;
            return to === 'celsius' ? k - 273.15 : to === 'fahrenheit' ? (k - 273.15) * 9 / 5 + 32 : k;
        }
        return n * a.factor / b.factor;
    }
    function breakdown(service, raw, units = {}) {
        let vals = Object.create(null), q = 1, qid = null;
        for (const f of service.fields) {
            if (f.type === 'text')
                continue;
            let n = Number(raw[f.id] ?? 0);
            if (!Number.isFinite(n))
                throw Error('value');
            vals[f.id] = convert(n, f.from, f.to, units);
            if (f.type === 'quantity') {
                q = n;
                qid = f.id;
                if (q < 0)
                    throw Error('quantity');
            }
        }
        let total = 0, parts = [];
        for (const r of service.rules) {
            if (r.type === 'formula' && r.enabled === false)
                continue;
            let n, m = q;
            if (r.type === 'fixed')
                n = Number(r.rate);
            else if (r.type === 'field_rate') {
                if (!Object.prototype.hasOwnProperty.call(vals, r.field))
                    throw Error('field');
                n = vals[r.field] * Number(r.rate);
                if (r.field === qid)
                    m = 1;
            }
            else if (r.type === 'formula') {
                n = formula(r.formula, vals);
                if (qid && r.formula.includes('[' + qid + ']'))
                    m = 1;
            }
            else
                throw Error('rule');
            const amount = n * m;
            total += amount;
            parts.push({ name: r.name, description: r.description || '', show: r.show !== false, amount });
        }
        if (!Number.isFinite(total) || total < 0)
            throw Error('total');
        return { total, parts, measurements: (service.measurements || []).filter(m => m.show !== false).map(m => ({ label: m.label, unit: m.unit, value: (() => {
                    try {
                        return formula(m.formula, vals);
                    }
                    catch (e) {
                        return null;
                    }
                })() })) };
    }
    function price(service, raw, units = {}) {
        return breakdown(service, raw, units).total;
    }
    function totals(items, c) {
        let subtotal = items.reduce((a, b) => a + b, 0), adjustment = items.length && c.minimum_enabled !== false ? Math.max(0, Number(c.minimum) - subtotal) : 0, base = subtotal + adjustment, rate = Number(c.tax_rate) / 100, tax = 0, net = base, total = base;
        if (c.tax_mode === 'exclusive') {
            tax = base * rate;
            total = base + tax;
        }
        if (c.tax_mode === 'inclusive') {
            net = base / (1 + rate);
            tax = base - net;
        }
        return { subtotal, adjustment, net, tax, total };
    }
    root.bytaria_dpqc_engine = { formula, convert, price, breakdown, totals };
})(typeof globalThis === 'object' ? globalThis : this);
