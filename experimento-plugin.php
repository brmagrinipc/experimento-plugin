<?php
/**
 * Plugin Name: Experimento Core
 * Description: Plugin customizado inicial do site experimento.brunomagrini.com.br.
 * Version: 0.1.0
 * Author: Bruno Willow
 */

if (!defined('ABSPATH')) {
    exit;
}

require_once __DIR__ . '/includes/blocks/class-experimento-blocks.php';

add_action('init', function () {
    register_post_type('nota_experimento', [
        'labels' => [
            'name' => 'Notas do Experimento',
            'singular_name' => 'Nota do Experimento',
        ],
        'public' => true,
        'show_in_rest' => true,
        'menu_icon' => 'dashicons-lightbulb',
        'supports' => ['title', 'editor', 'author'],
        'has_archive' => true,
        'rewrite' => ['slug' => 'notas'],
    ]);
});

Experimento_Blocks::init();

add_shortcode('experimento_status', function () {
    return '<div class="experimento-plugin-box"><strong>Experimento Core</strong><br>Plugin customizado ativo com CPT e shortcode funcionando.</div>';
});

add_action('wp_enqueue_scripts', function () {
    $css = '.experimento-plugin-box{padding:16px 18px;border:1px solid rgba(255,255,255,.12);border-radius:16px;background:rgba(255,255,255,.04);color:#edf2ff;max-width:440px}';
    wp_register_style('experimento-plugin-inline', false);
    wp_enqueue_style('experimento-plugin-inline');
    wp_add_inline_style('experimento-plugin-inline', $css);
});
