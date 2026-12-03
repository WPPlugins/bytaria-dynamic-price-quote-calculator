<?php
/**
 * Calculator integration.
 *
 * @package Bytaria_DPQC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Manage the calculator configuration and WordPress integration.
 */
final class Bytaria_DPQC {
	const OPTION = 'bytaria_dpqc_configuration';
	const PAGE   = 'bytaria-dpqc';
	/**
	 * Initialize the calculator option on activation.
	 */
	public static function activate() {
		add_option( self::OPTION, self::defaults() );
	}
	/**
	 * Register WordPress hooks and the calculator shortcode.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_post_bytaria_dpqc_save', array( __CLASS__, 'save' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'admin_assets' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'front_assets' ) );
		add_shortcode( 'bytaria_dpqc', array( __CLASS__, 'shortcode' ) );
	}
	/**
	 * Register the calculator administration menu.
	 */
	public static function menu() {
		add_menu_page( __( 'Price Calculator', 'bytaria-dynamic-price-quote-calculator' ), __( 'Price Calculator', 'bytaria-dynamic-price-quote-calculator' ), 'manage_options', self::PAGE, array( __CLASS__, 'editor' ), 'dashicons-calculator' );
	}
	/**
	 * Return the default calculator configuration.
	 *
	 * @return array Default configuration.
	 */
	public static function defaults() {
		return array(
			'currency'        => '€',
			'tax_rate'        => 0,
			'tax_mode'        => 'none',
			'minimum'         => 0,
			'layout'          => 'cards',
			'accent'          => '#026baa',
			'services'        => array(),
			'tax_name'        => '',
			'minimum_name'    => '',
			'minimum_enabled' => true,
			'tax_display'     => 'both',
			'presentation'    => 'grid',
			'desktop'         => 2,
			'tablet'          => 2,
			'equal_cards'     => false,
			'align_actions'   => false,
			'extras'          => 'visible',
			'density'         => 'comfortable',
			'width'           => 720,
			'estimate_label'  => '',
			'add_label'       => '',
			'clear_label'     => '',
		);
	}
	/**
	 * Retrieve the saved configuration merged with defaults.
	 *
	 * @return array Calculator configuration.
	 */
	public static function config() {
		$v = get_option( self::OPTION );
		return is_array( $v ) ? array_merge( self::defaults(), $v ) : self::defaults();
	}
	/**
	 * Render the calculator administration form.
	 */
	public static function editor() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		echo '<div class="wrap bd-admin">' .
			'<div class="bd-brand">' .
			'<span class="dashicons dashicons-calculator" aria-hidden="true">' .
			'</span>' .
			'<div>' .
			'<span class="bd-brand-name">BYTARIA</span>' .
			'<h1>' . esc_html__( 'Dynamic Price & Quote Calculator', 'bytaria-dynamic-price-quote-calculator' ) . '</h1>' .
			'</div>' .
			'<span class="bd-version">1.1.1</span>' .
			'</div>';
		// Read-only presentation flag; no data is modified by this request.
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Display-only notice.
		if ( isset( $_GET['bytaria_dpqc_saved'] ) && is_string( $_GET['bytaria_dpqc_saved'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['bytaria_dpqc_saved'] ) ) ) {
			echo '<div class="notice notice-success"><p>' . esc_html__( 'Calculator saved.', 'bytaria-dynamic-price-quote-calculator' ) . '</p></div>';
		}
		echo '<p class="bd-shortcode">' .
			'<strong>' . esc_html__( 'Shortcode', 'bytaria-dynamic-price-quote-calculator' ) . ':</strong> <code id="bd-shortcode-value">[bytaria_dpqc]</code> <button type="button" class="button" id="bd-copy-shortcode">' . esc_html__( 'Copy shortcode', 'bytaria-dynamic-price-quote-calculator' ) . '</button> <span id="bd-copy-status" role="status">' .
			'</span>' .
			'</p>' .
			'<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">' .
			'<input type="hidden" name="action" value="bytaria_dpqc_save">';
		wp_nonce_field( 'bytaria_dpqc_save', 'bytaria_dpqc_nonce' );
		echo '<div id="bytaria-dpqc-editor"></div><input type="hidden" id="bytaria-dpqc-data" name="bytaria_dpqc_data" value="' . esc_attr( wp_json_encode( self::config() ) ) . '">';
		echo '<div class="bd-save">';
		submit_button( __( 'Save calculator', 'bytaria-dynamic-price-quote-calculator' ) );
		echo '</div>';
		echo '</form></div>';
	}
	/**
	 * Enqueue assets for the requested calculator interface.
	 *
	 * @param string $name Interface asset name.
	 */
	public static function assets( $name ) {
		if ( wp_script_is( 'bytaria-dpqc-' . $name, 'enqueued' ) ) {
			return;
		}
		wp_enqueue_style( 'bytaria-dpqc', plugins_url( 'assets/style.css', __FILE__ ), array(), '1.1.1.4' );
		wp_enqueue_script( 'bytaria-dpqc-engine', plugins_url( 'assets/engine.js', __FILE__ ), array(), '1.1.1', true );
		wp_enqueue_script( 'bytaria-dpqc-' . $name, plugins_url( 'assets/' . $name . '.js', __FILE__ ), array( 'bytaria-dpqc-engine', 'wp-i18n' ), '1.1.1.2', true );
		wp_set_script_translations( 'bytaria-dpqc-' . $name, 'bytaria-dynamic-price-quote-calculator' );
		wp_localize_script( 'bytaria-dpqc-engine', 'bytaria_dpqc_units', Bytaria_DPQC_Units::get_units() );
	}
	/**
	 * Enqueue assets on the calculator administration screen.
	 *
	 * @param string $hook Current administration screen hook.
	 */
	public static function admin_assets( $hook ) {
		if ( 'toplevel_page_' . self::PAGE === $hook ) {
			self::assets( 'admin' );
			wp_enqueue_style( 'bytaria-dpqc-admin', plugins_url( 'assets/admin.css', __FILE__ ), array( 'bytaria-dpqc' ), '1.1.1.3' );
		}
	}
	/**
	 * Enqueue assets early for ordinary shortcode content.
	 */
	public static function front_assets() {
		// Enqueue early for ordinary shortcode content; the shortcode also enqueues
		// for page builders and other dynamic rendering paths.
		if ( is_singular() ) {
			$post = get_queried_object();
			if ( $post instanceof WP_Post && has_shortcode( $post->post_content, 'bytaria_dpqc' ) ) {
				self::assets( 'front' );
			}
		}
	}
	/**
	 * Validate formula grammar without evaluating sample values.
	 *
	 * @param string $expression Arithmetic expression.
	 * @param array  $ids Allowed numeric field identifiers.
	 * @return bool Whether the expression is valid.
	 */
	private static function valid_formula( $expression, $ids ) {
		if ( strlen( $expression ) > 500 ) {
			return false;
		}
		preg_match_all( '/\[[a-zA-Z_][a-zA-Z0-9_-]*\]|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[()+*\/-]/', $expression, $matches );
		$tokens = $matches[0];
		if ( ! $tokens || count( $tokens ) > 200 || implode( '', $tokens ) !== preg_replace( '/\s+/', '', $expression ) ) {
			return false;
		}
		$operand = true;
		$depth   = 0;
		foreach ( $tokens as $token ) {
			if ( $operand ) {
				if ( '+' === $token || '-' === $token ) {
					continue;
				}
				if ( '(' === $token ) {
					++$depth;
					continue;
				}
				if ( '[' === $token[0] ) {
					if ( ! isset( $ids[ substr( $token, 1, -1 ) ] ) ) {
						return false;
					}
				} elseif ( ! is_numeric( $token ) || ! is_finite( (float) $token ) ) {
					return false;
				}
				$operand = false;
			} else {
				if ( ')' === $token ) {
					if ( --$depth < 0 ) {
						return false;
					}
					continue;
				}
				if ( ! in_array( $token, array( '+', '-', '*', '/' ), true ) ) {
					return false;
				}
				$operand = true;
			}
		}
		return ! $operand && 0 === $depth;
	}
	/**
	 * Sanitize a scalar text value.
	 *
	 * @param mixed $v Input value.
	 * @return string Sanitized text.
	 * @throws InvalidArgumentException If the input is not a supported scalar.
	 */
	private static function text( $v ) {
		if ( ! is_string( $v ) && ! is_int( $v ) && ! is_float( $v ) ) {
			throw new InvalidArgumentException();
		}
		return sanitize_text_field( (string) $v );
	}
	/**
	 * Validate a finite number or an optional empty value.
	 *
	 * @param mixed    $v Input value.
	 * @param int|null $fallback Null permits an empty value.
	 * @return float|null Validated value.
	 * @throws InvalidArgumentException If the input is not a finite number.
	 */
	private static function num( $v, $fallback = 0 ) {
		if ( null === $fallback && ( '' === $v || null === $v ) ) {
			return null;
		}
		if ( ! is_numeric( $v ) || ! is_finite( (float) $v ) ) {
			throw new InvalidArgumentException();
		}
		return (float) $v;
	}
	/**
	 * Validate a value against an allowlist.
	 *
	 * @param mixed $v Input value.
	 * @param array $choices Allowed values.
	 * @return mixed Validated choice.
	 * @throws InvalidArgumentException If the input is not an allowed choice.
	 */
	private static function choice( $v, $choices ) {
		if ( ! in_array( $v, $choices, true ) ) {
			throw new InvalidArgumentException();
		}
		return $v;
	}
	/**
	 * Validate a boolean value.
	 *
	 * @param mixed $v Input value.
	 * @return bool Validated flag.
	 * @throws InvalidArgumentException If the input is not a boolean.
	 */
	private static function flag( $v ) {
		if ( ! is_bool( $v ) ) {
			throw new InvalidArgumentException();
		}
		return $v;
	}
	/**
	 * Validate a sequential array.
	 *
	 * @param mixed $v Input value.
	 * @return array Validated list.
	 * @throws InvalidArgumentException If the input is not a sequential array.
	 */
	private static function items( $v ) {
		if ( ! is_array( $v ) || array_values( $v ) !== $v ) {
			throw new InvalidArgumentException();
		}
		return $v;
	}
	/**
	 * Validate and sanitize the calculator configuration.
	 *
	 * @param array $raw Decoded configuration.
	 * @return array|null Clean configuration or null on failure.
	 */
	public static function clean( $raw ) {
		try {
			$c = self::defaults();
			foreach ( array( 'currency', 'tax_name', 'minimum_name', 'estimate_label', 'add_label', 'clear_label' ) as $k ) {
				$c[ $k ] = self::text( $raw[ $k ] ?? $c[ $k ] );
			}
			foreach ( array( 'tax_rate', 'minimum' ) as $k ) {
				$c[ $k ] = self::num( $raw[ $k ] ?? $c[ $k ] );
				if ( $c[ $k ] < 0 ) {
					return null;
				}
			}
			foreach ( array(
				'tax_mode'     => array( 'none', 'exclusive', 'inclusive' ),
				'layout'       => array( 'cards', 'compact' ),
				'presentation' => array( 'stacked', 'grid', 'dropdown' ),
				'tax_display'  => array( 'exclusive', 'inclusive', 'both' ),
				'extras'       => array( 'visible', 'collapsed' ),
				'density'      => array( 'comfortable', 'compact' ),
			) as $k => $choices ) {
				$c[ $k ] = self::choice( $raw[ $k ] ?? $c[ $k ], $choices );
			}
			foreach ( array( 'minimum_enabled', 'equal_cards', 'align_actions' ) as $k ) {
				$c[ $k ] = self::flag( $raw[ $k ] ?? $c[ $k ] );
			}
			$c['accent'] = sanitize_hex_color( self::text( $raw['accent'] ?? $c['accent'] ) );
			if ( ! $c['accent'] ) {
				return null;
			}
			foreach ( array(
				'desktop' => array( 2, 4 ),
				'tablet'  => array( 1, 2 ),
				'width'   => array( 320, 1600 ),
			) as $k => $range ) {
				$n = self::num( $raw[ $k ] ?? $c[ $k ] );
				if ( floor( $n ) !== $n || $n < $range[0] || $n > $range[1] ) {
					return null;
				}
				$c[ $k ] = (int) $n;
			}
			foreach ( self::items( $raw['services'] ?? array() ) as $s ) {
				if ( ! is_array( $s ) ) {
					return null;
				}
				$service     = array(
					'name'           => self::text( $s['name'] ?? '' ),
					'fields'         => array(),
					'rules'          => array(),
					'description'    => self::text( $s['description'] ?? '' ),
					'show_breakdown' => self::flag( $s['show_breakdown'] ?? true ),
					'measurements'   => array(),
				);
				$ids         = array();
				$numeric_ids = array();
				$quantity    = false;
				foreach ( self::items( $s['fields'] ?? array() ) as $f ) {
					if ( ! is_array( $f ) ) {
						return null;
					}
					$id = self::text( $f['id'] ?? '' );
					if ( ! preg_match( '/^[a-zA-Z_][a-zA-Z0-9_-]*$/D', $id ) || isset( $ids[ $id ] ) ) {
						return null;
					}
					$ids[ $id ] = true;
					$type       = self::choice( $f['type'] ?? 'number', array( 'number', 'quantity', 'dropdown', 'radio', 'checkbox', 'text' ) );
					if ( 'text' !== $type ) {
						$numeric_ids[ $id ] = true;
					}
					if ( 'quantity' === $type ) {
						if ( $quantity ) {
							return null;
						}
						$quantity = true;
					}
					$field = array(
						'id'       => $id,
						'type'     => $type,
						'required' => self::flag( $f['required'] ?? false ),
						'options'  => array(),
					);
					foreach ( array( 'label', 'help', 'unit', 'from', 'to', 'default' ) as $k ) {
						$field[ $k ] = self::text( $f[ $k ] ?? '' );
					}
					foreach ( array( 'min', 'max', 'step' ) as $k ) {
						$field[ $k ] = self::num( $f[ $k ] ?? '', null );
					}
					if ( null !== $field['min'] && null !== $field['max'] && $field['min'] > $field['max'] ) {
						return null;
					}
					if ( null !== $field['step'] && $field['step'] <= 0 ) {
						return null;
					}
					if ( '' !== $field['from'] || '' !== $field['to'] ) {
						if ( ! Bytaria_DPQC_Units::unit_exists( $field['from'] ) || ! Bytaria_DPQC_Units::are_compatible( $field['from'], $field['to'] ) ) {
							return null;
						}
					}
					foreach ( self::items( $f['options'] ?? array() ) as $o ) {
						if ( ! is_array( $o ) || ! isset( $o['value'] ) ) {
							return null;
						}
						$field['options'][] = array(
							'label' => self::text( $o['label'] ?? '' ),
							'value' => self::num( $o['value'] ),
						);
					}
					$service['fields'][] = $field;
				}
				foreach ( self::items( $s['rules'] ?? array() ) as $r ) {
					if ( ! is_array( $r ) ) {
						return null;
					}
					$type = self::choice( $r['type'] ?? 'fixed', array( 'fixed', 'field_rate', 'formula' ) );
					$rule = array(
						'type'    => $type,
						'name'    => self::text( $r['name'] ?? '' ),
						'enabled' => self::flag( $r['enabled'] ?? true ),
					);
					if ( 'formula' === $type ) {
						$rule['formula'] = self::text( $r['formula'] ?? '' );
						if ( strlen( $rule['formula'] ) > 500 || ( $rule['enabled'] && ! self::valid_formula( $rule['formula'], $numeric_ids ) ) ) {
							return null;
						}
					} else {
						$rule['rate'] = self::num( $r['rate'] ?? 0 );
						if ( 'field_rate' === $type ) {
							$rule['field'] = self::text( $r['field'] ?? '' );
							if ( ! isset( $numeric_ids[ $rule['field'] ] ) ) {
								return null;
							}
						}
					}
					$rule['show']        = self::flag( $r['show'] ?? true );
					$rule['description'] = self::text( $r['description'] ?? '' );
					$service['rules'][]  = $rule;
				}
				foreach ( self::items( $s['measurements'] ?? array() ) as $m ) {
					if ( ! is_array( $m ) ) {
						return null;
					}
					$formula = self::text( $m['formula'] ?? '' );
					if ( ! self::valid_formula( $formula, $numeric_ids ) ) {
						return null;
					}
					$service['measurements'][] = array(
						'label'   => self::text( $m['label'] ?? '' ),
						'unit'    => self::text( $m['unit'] ?? '' ),
						'formula' => $formula,
						'show'    => self::flag( $m['show'] ?? true ),
					);
				}
				$c['services'][] = $service;
			}
			return $c;
		} catch ( InvalidArgumentException $e ) {
			return null;
		}
	}
	/**
	 * Handle the authorized calculator configuration submission.
	 */
	public static function save() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Permission denied.', 'bytaria-dynamic-price-quote-calculator' ) );
		}
		check_admin_referer( 'bytaria_dpqc_save', 'bytaria_dpqc_nonce' );
		// Decode the structured request before sanitizing its individual values.
		// Text sanitizers applied to the JSON envelope would corrupt valid data.
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Immediately decoded and sanitized by the schema allowlist below.
		$payload = isset( $_POST['bytaria_dpqc_data'] ) && is_string( $_POST['bytaria_dpqc_data'] ) ? wp_unslash( $_POST['bytaria_dpqc_data'] ) : '';
		$raw     = json_decode( $payload, true, 64 );
		$clean   = JSON_ERROR_NONE === json_last_error() && is_array( $raw ) && isset( $raw['services'] ) && is_array( $raw['services'] ) ? self::clean( $raw ) : null;
		unset( $payload, $raw );
		if ( null === $clean ) {
			wp_die( esc_html__( 'Invalid calculator configuration. Return to the editor to correct it.', 'bytaria-dynamic-price-quote-calculator' ) );
		}
		update_option( self::OPTION, $clean );
		wp_safe_redirect(
			add_query_arg(
				array(
					'page'               => self::PAGE,
					'bytaria_dpqc_saved' => 1,
				),
				admin_url( 'admin.php' )
			)
		);
		exit;
	}
	/**
	 * Render the calculator shortcode container.
	 *
	 * @return string Calculator markup.
	 */
	public static function shortcode() {
		self::assets( 'front' );
		return '<div class="bytaria-dpqc" data-config="' . esc_attr( wp_json_encode( self::config() ) ) . '"></div>';
	}
}
