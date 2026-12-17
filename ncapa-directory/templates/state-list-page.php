<?php
defined('ABSPATH') || exit;

// Enqueue before get_header() so the stylesheet is available in wp_head().
// Reuse the existing script handle; the plugin's enqueue hook remains compatible.
$ncapa_plugin_root = dirname(__DIR__);
$ncapa_plugin_url = plugin_dir_url($ncapa_plugin_root . '/ncapa_directory.php');
wp_enqueue_style('ncapa-state-list-css', $ncapa_plugin_url . 'assets/css/state-list-page.css', [], (string) filemtime($ncapa_plugin_root . '/assets/css/state-list-page.css'));
wp_enqueue_script('ncapa-state-list-js', $ncapa_plugin_url . 'js/state-list-page.js', [], (string) filemtime($ncapa_plugin_root . '/js/state-list-page.js'), true);
get_header();
?>
<main id="state-list-container" class="ncapa-state-list" data-home="<?php echo esc_url(home_url('/')); ?>" data-states-api="<?php echo esc_url(rest_url('ncapa/v1/states')); ?>">
    <header class="nsl-hero">
        <div class="nsl-shell nsl-hero-inner">
            <a class="nsl-back" href="<?php echo esc_url(home_url('/')); ?>">← Back to home</a>
            <p class="nsl-eyebrow">NCAPA CONGRESSIONAL DIRECTORY</p>
            <h1>Explore by State</h1>
            <p class="nsl-intro">Discover congressional representatives and AANHPI demographic information across the United States.</p>
        </div>
    </header>
    <div class="nsl-shell nsl-content">
        <div class="nsl-controls" role="search" aria-label="Filter states and territories">
            <div class="nsl-search-control">
                <label for="nsl-search">Search states &amp; territories</label>
                <div class="nsl-search-wrap">
                    <input type="search" id="nsl-search" placeholder="Search by state name or abbreviation…" autocomplete="off" disabled>
                </div>
            </div>
            <div class="nsl-sort-control"><label for="nsl-sort">Sort by</label><select id="nsl-sort" disabled><option value="az">Name: A–Z</option><option value="za">Name: Z–A</option></select></div>
        </div>
        <div class="nsl-results-bar"><p id="nsl-status" role="status" aria-live="polite">Loading states and territories…</p><button type="button" id="nsl-clear" hidden>Clear search</button><button type="button" id="nsl-retry" hidden>Try again</button></div>
        <div id="state-list" aria-busy="true">
            <section id="nsl-states-section" class="nsl-section" aria-labelledby="nsl-states-title" hidden>
                <div class="nsl-section-heading"><h2 id="nsl-states-title">States</h2><span class="nsl-count" id="nsl-states-count"></span></div>
                <div id="nsl-states-grid" class="nsl-grid"></div>
            </section>
            <section id="nsl-other-section" class="nsl-section" aria-labelledby="nsl-other-title" hidden>
                <div class="nsl-section-heading"><h2 id="nsl-other-title">Federal district &amp; territories</h2><span class="nsl-count" id="nsl-other-count"></span></div>
                <div id="nsl-other-grid" class="nsl-grid"></div>
            </section>
        </div>
        <noscript><p class="nsl-noscript">Please enable JavaScript to browse the congressional directory.</p></noscript>
    </div>
</main>
<?php get_footer(); ?>
