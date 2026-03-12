<?php
if (!defined('ABSPATH')) {
    exit;
}

class Experimento_Blocks {
    public static function init(): void {
        add_action('init', [self::class, 'register']);
    }

    public static function register(): void {
        $base_url = plugin_dir_url(dirname(__FILE__, 2));
        $base_path = plugin_dir_path(dirname(__FILE__, 2));

        wp_register_script(
            'experimento-posts-explorer-editor',
            $base_url . 'assets/blocks/posts-explorer/editor.js',
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n'],
            filemtime($base_path . 'assets/blocks/posts-explorer/editor.js'),
            true
        );

        wp_register_script(
            'experimento-posts-explorer-view',
            $base_url . 'assets/blocks/posts-explorer/view.js',
            ['wp-element'],
            filemtime($base_path . 'assets/blocks/posts-explorer/view.js'),
            true
        );

        wp_register_style(
            'experimento-posts-explorer-style',
            $base_url . 'assets/blocks/posts-explorer/style.css',
            [],
            filemtime($base_path . 'assets/blocks/posts-explorer/style.css')
        );

        register_block_type($base_path . 'blocks/posts-explorer', [
            'render_callback' => [self::class, 'render_posts_explorer'],
        ]);
    }

    public static function render_posts_explorer(array $attributes = []): string {
        $attributes = wp_parse_args($attributes, [
            'title' => 'Explorar posts',
            'description' => 'Filtre posts por busca, categoria e tag em uma listagem dinâmica alimentada pela REST API do WordPress.',
            'postsPerPage' => 12,
            'showSearch' => true,
            'showCategoryFilter' => true,
            'showTagFilter' => true,
        ]);

        wp_enqueue_script('experimento-posts-explorer-view');
        wp_enqueue_style('experimento-posts-explorer-style');

        wp_localize_script('experimento-posts-explorer-view', 'experimentoBlocksData', [
            'root' => esc_url_raw(rest_url('wp/v2')),
            'homeUrl' => esc_url_raw(home_url('/')),
        ]);

        $wrapper_attributes = get_block_wrapper_attributes([
            'class' => 'experimento-posts-explorer',
            'data-title' => wp_strip_all_tags($attributes['title']),
            'data-description' => wp_strip_all_tags($attributes['description']),
            'data-posts-per-page' => (string) max(1, intval($attributes['postsPerPage'])),
            'data-show-search' => $attributes['showSearch'] ? 'true' : 'false',
            'data-show-category-filter' => $attributes['showCategoryFilter'] ? 'true' : 'false',
            'data-show-tag-filter' => $attributes['showTagFilter'] ? 'true' : 'false',
        ]);

        ob_start();
        ?>
        <section <?php echo $wrapper_attributes; ?>>
            <div class="experimento-posts-explorer__mount"></div>
        </section>
        <?php
        return (string) ob_get_clean();
    }
}
