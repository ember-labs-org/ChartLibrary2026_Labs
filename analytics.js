/* Ember Labs event tracking for the 2026 chart library.
 *
 * Uses Umami (cookieless, no personal data), loaded in the page's <head>. This file only
 * watches the page and reports the events below; it doesn't change how the library works.
 * If Umami is blocked or missing, the library works as normal.
 *
 * Every event carries tool: 'chart-library'.
 *
 * Events
 *   search_used          {query, results}         a search, once the visitor pauses typing
 *   search_no_results    {query}                  a search that found nothing (what people
 *                                                 look for that the library doesn't have)
 *   search_cleared                                the × in the search box
 *   topic_selected       {topic, on}              a topic chip turned on or off
 *   setting_changed      {setting, value}         "Only charts with Ember data" switch, or
 *                                                 the Newest / Shuffle order
 *   chart_opened         {chart, id, report, via} a chart opened from the grid, or from a
 *                                                 shared link (via: grid | link)
 *   download_clicked     {what: 'image', chart}   Download image
 *   link_copied          {chart}                  Copy link to this chart
 *   embed_copied         {chart}                  Copy embed code
 *   interactive_opened   {chart}                  Open interactive chart (phones)
 *   report_opened        {chart, report}          Read the report
 *   data_link_clicked    {dataset, where}         a green Ember data link, on a card or in
 *                                                 the chart view (where: card | view)
 *   images_blocked                                the "chart images are being blocked" warning
 *                                                 appeared
 *
 * The page relies on these hooks (keep them if the page changes): #q, #clear, #status,
 * #empty, #try button[data-topic], #sw, #tabs button[data-order], #grid .open[data-id],
 * .data a, #view, #vt, #vr, #vdl, #vcopy, #vembed, #vlive, #vlink, #warn.
 */
(function () {
    'use strict';

    var TOOL = 'chart-library';

    function text(el, max) {
        if (!el) return undefined;
        var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
        return t ? t.slice(0, max || 80).trim() : undefined;
    }
    function track(name, data) {
        try {
            if (!window.umami || typeof window.umami.track !== 'function') return;
            var payload = { tool: TOOL };
            if (data) Object.keys(data).forEach(function (k) {
                if (data[k] !== undefined && data[k] !== null && data[k] !== '') payload[k] = data[k];
            });
            window.umami.track(name, payload);
        } catch (e) { /* never let tracking break the tool */ }
    }
    window.labsTrack = track;

    // Only count what a visitor actually did (script-made events are marked untrusted).
    // (__labsTrackUntrusted exists only so automated tests can simulate clicks.)
    function byVisitor(e) { return e.isTrusted !== false || window.__labsTrackUntrusted === true; }

    function $(id) { return document.getElementById(id); }
    function openChart() {
        return { chart: text($('vt')), report: text($('vr')), id: (location.hash.match(/^#chart-(\d+)$/) || [])[1] };
    }
    function shown(el) { return !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none'; }

    // Searches: report once the visitor stops typing for 1.5 s, and not the same query twice running.
    var searchTimer, lastQuery = '';
    function reportSearch() {
        var input = $('q');
        var q = input ? input.value.trim().slice(0, 60) : '';
        if (!q || q === lastQuery) return;
        lastQuery = q;
        // Read the result count from the status line the page writes ("12 charts match ...").
        var m = (text($('status')) || '').match(/^(\d+)/);
        var results = m ? Number(m[1]) : undefined;
        if (results === 0 || shown($('empty'))) track('search_no_results', { query: q });
        else track('search_used', { query: q, results: results });
    }

    document.addEventListener('input', function (e) {
        if (!byVisitor(e) || !e.target || e.target.id !== 'q') return;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(reportSearch, 1500);
    }, true);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target && e.target.id === 'q' && byVisitor(e)) {
            clearTimeout(searchTimer);
            setTimeout(reportSearch, 200);   // after the page's own 120 ms update
        }
    }, true);

    document.addEventListener('click', function (e) {
        if (!byVisitor(e)) return;
        var t = e.target;
        if (!t || !t.closest) return;
        var el;

        if (t.closest('#clear')) { lastQuery = ''; return track('search_cleared'); }
        if ((el = t.closest('#try button[data-topic]'))) {
            var topic = el.getAttribute('data-topic');
            // Report the state after the page applies the click.
            return setTimeout(function () {
                track('topic_selected', { topic: topic, on: el.getAttribute('aria-pressed') === 'true' });
            }, 0);
        }
        if (t.closest('#sw')) {
            return setTimeout(function () {
                track('setting_changed', { setting: 'ember_data_only', value: $('sw').getAttribute('aria-checked') === 'true' ? 'on' : 'off' });
            }, 0);
        }
        if ((el = t.closest('#tabs button[data-order]'))) {
            return track('setting_changed', { setting: 'order', value: el.getAttribute('data-order') });
        }
        if ((el = t.closest('.data a'))) {
            return track('data_link_clicked', { dataset: text(el), where: el.closest('#view') ? 'view' : 'card' });
        }
        if (t.closest('#grid .open')) {
            // The page fills in the chart view on the same click; read it straight after.
            return setTimeout(function () {
                var c = openChart(); c.via = 'grid'; track('chart_opened', c);
            }, 0);
        }
        if (t.closest('#vdl')) { var d = openChart(); return track('download_clicked', { what: 'image', chart: d.chart }); }
        if (t.closest('#vcopy')) return track('link_copied', { chart: openChart().chart });
        if (t.closest('#vembed')) return track('embed_copied', { chart: openChart().chart });
        if (t.closest('#vlive')) return track('interactive_opened', { chart: openChart().chart });
        if (t.closest('#vlink')) { var r = openChart(); return track('report_opened', { chart: r.chart, report: r.report }); }
    }, true);

    function start() {
        // A visitor arriving on a shared link (#chart-…) sees that chart straight away.
        if (/^#chart-\d+$/.test(location.hash) && $('view') && $('view').open) {
            var c = openChart(); c.via = 'link'; track('chart_opened', c);
        }
        // The page shows #warn when chart images can't load (e.g. blocked by a network or app).
        var warn = $('warn');
        if (warn && window.MutationObserver) {
            var reported = false;
            new MutationObserver(function () {
                if (!reported && warn.style.display === 'block') { reported = true; track('images_blocked'); }
            }).observe(warn, { attributes: true, attributeFilter: ['style'] });
        }
    }
    // Umami loads with defer too, so wait until the page (and Umami) have run.
    if (document.readyState === 'complete') setTimeout(start, 0);
    else window.addEventListener('load', function () { setTimeout(start, 0); });
})();
