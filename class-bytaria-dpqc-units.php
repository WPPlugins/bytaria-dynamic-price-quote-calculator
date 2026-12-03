<?php
/**
 * Unit registry and conversion helpers.
 *
 * @package Bytaria_DPQC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Unit registry and conversion engine.
 *
 * Conversion factors use one canonical base unit per family:
 *
 * Length      = metre
 * Area        = square metre
 * Volume      = litre
 * Mass        = kilogram
 * Time        = second
 * Temperature = kelvin
 *
 * Temperature is handled separately because its conversions
 * require offsets as well as multiplication.
 */
class Bytaria_DPQC_Units {

	/**
	 * Return all supported unit families.
	 */
	public static function get_families() {

		return array(
			'none'        => array(
				'label' => __(
					'None / Custom',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'length'      => array(
				'label' => __(
					'Length',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'area'        => array(
				'label' => __(
					'Area',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'volume'      => array(
				'label' => __(
					'Volume',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'mass'        => array(
				'label' => __(
					'Mass / Weight',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'time'        => array(
				'label' => __(
					'Time',
					'bytaria-dynamic-price-quote-calculator'
				),
			),

			'temperature' => array(
				'label' => __(
					'Temperature',
					'bytaria-dynamic-price-quote-calculator'
				),
			),
		);
	}

	/**
	 * Return complete unit registry.
	 *
	 * The factor is the multiplier required to convert the unit
	 * into the canonical unit for its family.
	 */
	public static function get_units() {

		return array(

			/*
			 * LENGTH
			 * Canonical unit: metre.
			 */
			'mm'         => array(
				'family' => 'length',
				'label'  => __( 'Millimetre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mm',
				'system' => 'metric',
				'factor' => 0.001,
			),

			'cm'         => array(
				'family' => 'length',
				'label'  => __( 'Centimetre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'cm',
				'system' => 'metric',
				'factor' => 0.01,
			),

			'm'          => array(
				'family' => 'length',
				'label'  => __( 'Metre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'm',
				'system' => 'metric',
				'factor' => 1,
			),

			'km'         => array(
				'family' => 'length',
				'label'  => __( 'Kilometre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'km',
				'system' => 'metric',
				'factor' => 1000,
			),

			'in'         => array(
				'family' => 'length',
				'label'  => __( 'Inch', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'in',
				'system' => 'imperial',
				'factor' => 0.0254,
			),

			'ft'         => array(
				'family' => 'length',
				'label'  => __( 'Foot', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'ft',
				'system' => 'imperial',
				'factor' => 0.3048,
			),

			'yd'         => array(
				'family' => 'length',
				'label'  => __( 'Yard', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'yd',
				'system' => 'imperial',
				'factor' => 0.9144,
			),

			'mi'         => array(
				'family' => 'length',
				'label'  => __( 'Mile', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mi',
				'system' => 'imperial',
				'factor' => 1609.344,
			),

			/*
			 * AREA
			 * Canonical unit: square metre.
			 */
			'mm2'        => array(
				'family' => 'area',
				'label'  => __( 'Square millimetre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mm²',
				'system' => 'metric',
				'factor' => 0.000001,
			),

			'cm2'        => array(
				'family' => 'area',
				'label'  => __( 'Square centimetre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'cm²',
				'system' => 'metric',
				'factor' => 0.0001,
			),

			'm2'         => array(
				'family' => 'area',
				'label'  => __( 'Square metre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'm²',
				'system' => 'metric',
				'factor' => 1,
			),

			'km2'        => array(
				'family' => 'area',
				'label'  => __( 'Square kilometre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'km²',
				'system' => 'metric',
				'factor' => 1000000,
			),

			'ha'         => array(
				'family' => 'area',
				'label'  => __( 'Hectare', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'ha',
				'system' => 'metric',
				'factor' => 10000,
			),

			'in2'        => array(
				'family' => 'area',
				'label'  => __( 'Square inch', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'in²',
				'system' => 'imperial',
				'factor' => 0.00064516,
			),

			'ft2'        => array(
				'family' => 'area',
				'label'  => __( 'Square foot', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'ft²',
				'system' => 'imperial',
				'factor' => 0.09290304,
			),

			'yd2'        => array(
				'family' => 'area',
				'label'  => __( 'Square yard', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'yd²',
				'system' => 'imperial',
				'factor' => 0.83612736,
			),

			'acre'       => array(
				'family' => 'area',
				'label'  => __( 'Acre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'acre',
				'system' => 'imperial',
				'factor' => 4046.8564224,
			),

			'mi2'        => array(
				'family' => 'area',
				'label'  => __( 'Square mile', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mi²',
				'system' => 'imperial',
				'factor' => 2589988.110336,
			),

			/*
			 * VOLUME
			 * Canonical unit: litre.
			 */
			'ml'         => array(
				'family' => 'volume',
				'label'  => __( 'Millilitre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mL',
				'system' => 'metric',
				'factor' => 0.001,
			),

			'cl'         => array(
				'family' => 'volume',
				'label'  => __( 'Centilitre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'cL',
				'system' => 'metric',
				'factor' => 0.01,
			),

			'dl'         => array(
				'family' => 'volume',
				'label'  => __( 'Decilitre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'dL',
				'system' => 'metric',
				'factor' => 0.1,
			),

			'l'          => array(
				'family' => 'volume',
				'label'  => __( 'Litre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'L',
				'system' => 'metric',
				'factor' => 1,
			),

			'cm3'        => array(
				'family' => 'volume',
				'label'  => __( 'Cubic centimetre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'cm³',
				'system' => 'metric',
				'factor' => 0.001,
			),

			'm3'         => array(
				'family' => 'volume',
				'label'  => __( 'Cubic metre', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'm³',
				'system' => 'metric',
				'factor' => 1000,
			),

			'in3'        => array(
				'family' => 'volume',
				'label'  => __( 'Cubic inch', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'in³',
				'system' => 'imperial',
				'factor' => 0.016387064,
			),

			'ft3'        => array(
				'family' => 'volume',
				'label'  => __( 'Cubic foot', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'ft³',
				'system' => 'imperial',
				'factor' => 28.316846592,
			),

			'yd3'        => array(
				'family' => 'volume',
				'label'  => __( 'Cubic yard', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'yd³',
				'system' => 'imperial',
				'factor' => 764.554857984,
			),

			/*
			 * US CUSTOMARY LIQUID VOLUME
			 */
			'us_floz'    => array(
				'family' => 'volume',
				'label'  => __( 'US fluid ounce', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'US fl oz',
				'system' => 'imperial',
				'factor' => 0.0295735295625,
			),

			'us_cup'     => array(
				'family' => 'volume',
				'label'  => __( 'US cup', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'US cup',
				'system' => 'imperial',
				'factor' => 0.2365882365,
			),

			'us_pt'      => array(
				'family' => 'volume',
				'label'  => __( 'US pint', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'US pt',
				'system' => 'imperial',
				'factor' => 0.473176473,
			),

			'us_qt'      => array(
				'family' => 'volume',
				'label'  => __( 'US quart', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'US qt',
				'system' => 'imperial',
				'factor' => 0.946352946,
			),

			'us_gal'     => array(
				'family' => 'volume',
				'label'  => __( 'US gallon', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'US gal',
				'system' => 'imperial',
				'factor' => 3.785411784,
			),

			/*
			 * BRITISH IMPERIAL LIQUID VOLUME
			 */
			'imp_floz'   => array(
				'family' => 'volume',
				'label'  => __( 'Imperial fluid ounce', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'Imp fl oz',
				'system' => 'imperial',
				'factor' => 0.0284130625,
			),

			'imp_pt'     => array(
				'family' => 'volume',
				'label'  => __( 'Imperial pint', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'Imp pt',
				'system' => 'imperial',
				'factor' => 0.56826125,
			),

			'imp_qt'     => array(
				'family' => 'volume',
				'label'  => __( 'Imperial quart', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'Imp qt',
				'system' => 'imperial',
				'factor' => 1.1365225,
			),

			'imp_gal'    => array(
				'family' => 'volume',
				'label'  => __( 'Imperial gallon', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'Imp gal',
				'system' => 'imperial',
				'factor' => 4.54609,
			),

			/*
			 * MASS
			 * Canonical unit: kilogram.
			 */
			'mg'         => array(
				'family' => 'mass',
				'label'  => __( 'Milligram', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'mg',
				'system' => 'metric',
				'factor' => 0.000001,
			),

			'g'          => array(
				'family' => 'mass',
				'label'  => __( 'Gram', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'g',
				'system' => 'metric',
				'factor' => 0.001,
			),

			'kg'         => array(
				'family' => 'mass',
				'label'  => __( 'Kilogram', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'kg',
				'system' => 'metric',
				'factor' => 1,
			),

			't'          => array(
				'family' => 'mass',
				'label'  => __( 'Metric tonne', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 't',
				'system' => 'metric',
				'factor' => 1000,
			),

			'oz'         => array(
				'family' => 'mass',
				'label'  => __( 'Ounce', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'oz',
				'system' => 'imperial',
				'factor' => 0.028349523125,
			),

			'lb'         => array(
				'family' => 'mass',
				'label'  => __( 'Pound', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'lb',
				'system' => 'imperial',
				'factor' => 0.45359237,
			),

			'st'         => array(
				'family' => 'mass',
				'label'  => __( 'Stone', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'st',
				'system' => 'imperial',
				'factor' => 6.35029318,
			),

			'short_ton'  => array(
				'family' => 'mass',
				'label'  => __( 'US short ton', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'short ton',
				'system' => 'imperial',
				'factor' => 907.18474,
			),

			'long_ton'   => array(
				'family' => 'mass',
				'label'  => __( 'Imperial long ton', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'long ton',
				'system' => 'imperial',
				'factor' => 1016.0469088,
			),

			/*
			 * TIME
			 * Canonical unit: second.
			 */
			'sec'        => array(
				'family' => 'time',
				'label'  => __( 'Second', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 's',
				'system' => 'neutral',
				'factor' => 1,
			),

			'min'        => array(
				'family' => 'time',
				'label'  => __( 'Minute', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'min',
				'system' => 'neutral',
				'factor' => 60,
			),

			'hour'       => array(
				'family' => 'time',
				'label'  => __( 'Hour', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'h',
				'system' => 'neutral',
				'factor' => 3600,
			),

			'day'        => array(
				'family' => 'time',
				'label'  => __( 'Day', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'day',
				'system' => 'neutral',
				'factor' => 86400,
			),

			'week'       => array(
				'family' => 'time',
				'label'  => __( 'Week', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'week',
				'system' => 'neutral',
				'factor' => 604800,
			),

			/*
			 * TEMPERATURE
			 *
			 * Temperature does not use the standard factor
			 * conversion because Celsius and Fahrenheit
			 * require offsets.
			 */
			'celsius'    => array(
				'family' => 'temperature',
				'label'  => __( 'Celsius', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => '°C',
				'system' => 'metric',
			),

			'fahrenheit' => array(
				'family' => 'temperature',
				'label'  => __( 'Fahrenheit', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => '°F',
				'system' => 'imperial',
			),

			'kelvin'     => array(
				'family' => 'temperature',
				'label'  => __( 'Kelvin', 'bytaria-dynamic-price-quote-calculator' ),
				'symbol' => 'K',
				'system' => 'neutral',
			),
		);
	}

	/**
	 * Return units belonging to one family.
	 *
	 * @param string $family Unit family identifier.
	 */
	public static function get_units_by_family( $family ) {

		$result = array();

		foreach ( self::get_units() as $key => $unit ) {

			if (
				isset( $unit['family'] ) &&
				$unit['family'] === $family
			) {
				$result[ $key ] = $unit;
			}
		}

		return $result;
	}

	/**
	 * Return units ordered according to the preferred
	 * global unit system.
	 *
	 * This affects presentation only.
	 * It never restricts available conversions.
	 *
	 * @param string $family Unit family identifier.
	 * @param string $preference Preferred unit system.
	 */
	public static function get_units_for_preference(
		$family,
		$preference = 'metric'
	) {

		$units = self::get_units_by_family( $family );

		if ( 'mixed' === $preference ) {
			return $units;
		}

		$preferred = array();
		$other     = array();

		foreach ( $units as $key => $unit ) {

			$system = isset( $unit['system'] )
				? $unit['system']
				: 'neutral';

			if (
				$system === $preference ||
				'neutral' === $system
			) {
				$preferred[ $key ] = $unit;
			} else {
				$other[ $key ] = $unit;
			}
		}

		return $preferred + $other;
	}

	/**
	 * Determine whether a unit exists.
	 *
	 * @param string $unit_key Unit identifier.
	 */
	public static function unit_exists( $unit_key ) {

		$units = self::get_units();

		return isset( $units[ $unit_key ] );
	}

	/**
	 * Return one unit definition.
	 *
	 * @param string $unit_key Unit identifier.
	 */
	public static function get_unit( $unit_key ) {

		$units = self::get_units();

		return isset( $units[ $unit_key ] )
			? $units[ $unit_key ]
			: null;
	}

	/**
	 * Determine whether two units are compatible.
	 *
	 * @param string $from_unit Source unit identifier.
	 * @param string $to_unit Destination unit identifier.
	 */
	public static function are_compatible(
		$from_unit,
		$to_unit
	) {

		$from = self::get_unit( $from_unit );
		$to   = self::get_unit( $to_unit );

		if ( ! $from || ! $to ) {
			return false;
		}

		return (
			isset( $from['family'] ) &&
			isset( $to['family'] ) &&
			$from['family'] === $to['family']
		);
	}

	/**
	 * Convert a numeric value between compatible units.
	 *
	 * Returns null when conversion is not possible.
	 *
	 * @param float|int|string $value Numeric value to convert.
	 * @param string           $from_unit Source unit identifier.
	 * @param string           $to_unit Destination unit identifier.
	 */
	public static function convert(
		$value,
		$from_unit,
		$to_unit
	) {

		if ( ! is_numeric( $value ) ) {
			return null;
		}

		$value = (float) $value;

		if ( $from_unit === $to_unit ) {
			return $value;
		}

		if (
			! self::are_compatible(
				$from_unit,
				$to_unit
			)
		) {
			return null;
		}

		$from = self::get_unit( $from_unit );
		$to   = self::get_unit( $to_unit );

		/*
		 * Temperature requires affine conversion.
		 */
		if ( 'temperature' === $from['family'] ) {
			return self::convert_temperature(
				$value,
				$from_unit,
				$to_unit
			);
		}

		if (
			! isset( $from['factor'] ) ||
			! isset( $to['factor'] ) ||
			0.0 === (float) $to['factor']
		) {
			return null;
		}

		/*
		 * Convert source to canonical unit,
		 * then canonical unit to destination.
		 */
		$canonical =
			$value * (float) $from['factor'];

		return $canonical / (float) $to['factor'];
	}

	/**
	 * Convert temperature through Kelvin.
	 *
	 * @param float  $value Temperature to convert.
	 * @param string $from_unit Source unit identifier.
	 * @param string $to_unit Destination unit identifier.
	 */
	private static function convert_temperature(
		$value,
		$from_unit,
		$to_unit
	) {
		/*
		 * Source -> Kelvin.
		 */
		switch ( $from_unit ) {

			case 'celsius':
				$kelvin = $value + 273.15;
				break;

			case 'fahrenheit':
				$kelvin =
					( $value - 32 ) * 5 / 9 +
					273.15;
				break;

			case 'kelvin':
				$kelvin = $value;
				break;

			default:
				return null;
		}

		/*
		 * Kelvin -> destination.
		 */
		switch ( $to_unit ) {

			case 'celsius':
				return $kelvin - 273.15;

			case 'fahrenheit':
				return (
					( $kelvin - 273.15 ) *
					9 / 5
				) + 32;

			case 'kelvin':
				return $kelvin;

			default:
				return null;
		}
	}
}
