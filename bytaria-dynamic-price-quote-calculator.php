<?php
/**
 * Plugin Name: Bytaria Dynamic Price & Quote Calculator
 * Description: Build a service price calculator with multiple services, live estimates and arithmetic pricing rules.
 * Version: 1.1.1
 * Author: Bytaria
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: bytaria-dynamic-price-quote-calculator
 *
 * @package Bytaria_DPQC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
require_once __DIR__ . '/class-bytaria-dpqc-units.php';
require_once __DIR__ . '/class-bytaria-dpqc.php';

register_activation_hook( __FILE__, array( 'Bytaria_DPQC', 'activate' ) );
Bytaria_DPQC::init();
