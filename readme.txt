=== Bytaria Dynamic Price & Quote Calculator ===
Contributors: bytaria
Tags: price calculator, service calculator, estimates, pricing
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.1.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Build a service price calculator with arithmetic formulas and live estimates.

== Description ==
Configure one service calculator with multiple services, numeric and quantity inputs, selections, fixed charges, field rates and arithmetic formulas. Includes unit conversion, an estimate basket, minimum estimate adjustment, tax settings and responsive stacked, grid and dropdown layouts with compact additional service rows. Estimates are calculated locally in the browser and are not orders or binding quotations.

== Installation ==
1. Activate the plugin.
2. Open Price Calculator in the dashboard and configure its services.
3. Save and paste the shortcode [bytaria_dpqc] into a page.
4. Verify all prices against your business rules.

== Frequently Asked Questions ==

= Are hidden pricing rules confidential? =

No. Calculations run in the visitor’s browser. Hiding a breakdown component changes its presentation, not the visibility of its underlying configuration to someone inspecting the page. Do not enter confidential pricing information.

= Can I display the calculator more than once? =

Yes. Use the shortcode on multiple pages or more than once on a page. Each displayed estimate is independent, but all instances use the same saved calculator configuration.

== Source code ==
All distributed PHP, JavaScript and CSS files are the original, editable source. No compilation or minification step is required.

== Changelog ==
= 1.1.1 =
* Improve source readability, structured configuration validation and identifier consistency.
= 1.1.0 =
* Initial public release of the standalone calculator.
* Preserve admin tab and accordion states during configuration within the browser session.
= 1.0.9 =
* Clarified calculator scope and browser-side pricing visibility.
* Improved translation placeholders and documented the read-only save notice.
= 1.0.8 =
* Load public assets when the calculator is rendered.
* Improved Help documentation, style scoping and translation readiness.
= 1.0.7 =
* Aligned estimate rows, added shortcode copying and support guidance.
* Improved extractable interface labels.
= 1.0.6 =
* Improved colour entry, formula preview and estimate presentation.
* Improved translation extraction and request handling.
= 1.0.5 =
* Live pricing breakdown, configurable measurements and estimate details.
* Editor expansion state, clearer validation and quantity accumulation.
= 1.0.4 =
* Branded administration layout and settings navigation.
= 1.0.3 =
* Restored tax labels, minimum charge labels and responsive presentation controls.
* Standalone development rebuild.
