<?php
defined('ABSPATH') || exit;
get_header();
?>
<main class="ncapa-state" id="ncapa-state-page"
    data-home="<?php echo esc_url(home_url('/')); ?>"
    data-states-api="<?php echo esc_url(rest_url('ncapa/v1/states')); ?>"
    data-demographics-api="<?php echo esc_url(rest_url('ncapa/v1/demographics')); ?>">
    <header class="state-header" id="state-overview">
        <div class="state-hero-art" aria-hidden="true"><i class="fas fa-landmark" aria-hidden="true"></i></div>
        <div class="ncapa-shell hero-inner">
            <div class="hero-top">
                <a href="<?php echo esc_url(add_query_arg('ncapa_states', '1', home_url('/'))); ?>" class="back-link"><i class="fas fa-arrow-left" aria-hidden="true"></i> Back to all states</a>
                <div class="state-switcher">
                    <label for="ncapa-state-select">Explore another state</label>
                    <select id="ncapa-state-select" disabled><option value="">Loading states…</option></select>
                </div>
            </div>
            <div class="hero-title">
                <span class="state-code-badge" id="state-code" aria-hidden="true">—</span>
                <div><p class="hero-eyebrow">NCAPA CONGRESSIONAL DIRECTORY</p><h1 id="state-name">Loading state…</h1><p class="hero-subtitle">U.S. Congressional Delegation &amp; Demographics</p></div>
            </div>
            <nav class="state-tabs" aria-label="State page sections">
                <a class="is-active" href="#state-overview" aria-current="location">Overview</a>
                <a href="#state-demographics">Demographics</a>
                <a href="#state-representatives">Representatives</a>
            </nav>
        </div>
    </header>
    <div class="ncapa-shell state-content">
        <p id="state-status" class="state-status" role="status" aria-live="polite">Loading congressional information…</p>
        <section class="demographics-section" id="state-demographics" aria-labelledby="demographics-title">
            <div class="section-heading"><span class="section-icon" aria-hidden="true"><i class="fas fa-chart-bar" aria-hidden="true"></i></span><h2 id="demographics-title">Key Demographic Data</h2></div>
            <div class="demographic-panel">
                <div id="demographics-list" class="demographic-grid" aria-busy="true"></div>
                <p class="demographics-source" id="demographics-source"><span aria-hidden="true"><i class="fas fa-info-circle" aria-hidden="true"></i></span><span>Historical demographic data: 2011–2015 American Community Survey (ACS). These figures describe the Asian population categories in this dataset, not current or comprehensive AANHPI population counts.</span></p>
            </div>
        </section>
        <section class="congress-section" id="state-representatives" aria-label="Congressional representatives">
            <div class="section-heading"><span class="section-icon" aria-hidden="true"><i class="fas fa-landmark" aria-hidden="true"></i></span><h2 id="senator-overview-title">U.S. Senators</h2><span id="senator-count" class="section-count" aria-label="Number of senators">—</span></div>
            <div id="senators-list" class="member-grid senator-grid" aria-busy="true"></div>
            <div class="section-heading house-heading"><span class="section-icon" aria-hidden="true"><i class="fas fa-users" aria-hidden="true"></i></span><h2 id="representative-overview-title">U.S. House Representatives</h2><span id="rep-count" class="section-count" aria-label="Number of House representatives">—</span></div>
            <div id="representatives-list" class="member-grid house-grid" aria-busy="true"></div>
        </section>
        <a class="bottom-back" href="<?php echo esc_url(add_query_arg('ncapa_states', '1', home_url('/'))); ?>"><i class="fas fa-arrow-left" aria-hidden="true"></i> Explore all states</a>
    </div>
</main>
<?php get_footer(); ?>
