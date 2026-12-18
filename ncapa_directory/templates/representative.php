<?php defined('ABSPATH') || exit; ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>

    <header class="navbar">
        <div class="navbar-container">
            <div class="logo">
                <img src="<?php echo esc_url(NCAPA_URL . 'assets/images/ncapa-logo.png'); ?>" alt="NCAPA Logo" class="ncapa-logo">
                <p>Community &amp; Representation Directory</p>
            </div>
            
        </div>
    </header>
    <!-- Main Page Content -->
    <main class="page-container">

        <p id="profile-status" role="status" aria-live="polite"></p>

        <!-- Back Navigation -->
        <a href="<?php echo esc_url(home_url('/')); ?>" class="back-link">
            ← Back to representatives
        </a>


        <!-- Representative Profile -->
        <section class="profile-card">

            <div class="profile-photo" aria-label="Representative photo"></div>

            <div class="profile-info">

                <p class="eyebrow">REPRESENTATIVE PROFILE</p>

                <h2 id="representative-name">
                    Loading representative...
                </h2>

                <p id="representative-position">
                    Loading district...
                </p>

                <p id="representative-party"></p>

            </div>

        </section>


        <!-- Main Information Layout -->
        <div class="content-grid">

            <!-- LEFT COLUMN -->
            <div class="left-column">

                <!-- AAPI Demographics -->
                <section class="card demographics-card">

                    <p class="eyebrow">COMMUNITY SNAPSHOT</p>

                    <h3>AAPI Population Statistics</h3>

                    <div class="population-number" id="aapi-population">
                        Loading...
                    </div>

                    <p class="description">
                        Asian American, Native Hawaiian, and Pacific Islander population reported
                        for this congressional district in the 2024 ACS 5-Year Estimates.
                    </p>

                    <div class="population-bar-section">

                        <div class="bar-label">
                            <span>Share of total district population</span>
                            <strong id="aapi-percentage">Loading...</strong>
                        </div>

                        <div class="progress-bar">
                            <div
                                class="progress-fill"
                                id="aapi-progress">
                            </div>
                        </div>

                    </div>

                    <div class="stat-row">
                        <span>Total district population</span>
                        <strong id="total-population">Loading...</strong>
                    </div>

                    <div class="stat-row">
                        <span>AAPI population share</span>
                        <strong id="aapi-share">Loading...</strong>
                    </div>

                    <div class="data-note">
                        Data source: 2024 American Community Survey, 5-Year Estimates
                    </div>

                </section>


                <!-- Congressional District Map -->
                <section class="card map-card">

                    <h3>District Map</h3>

                    <div id="district-map">
                        <p>Loading district map...</p>
                    </div>

                </section>

            </div>


            <!-- RIGHT COLUMN -->
            <div class="right-column">

                <!-- Contact Information -->
                <section class="card contact-card">

                    <h3>Contact Information</h3>

                    <div class="contact-item">
                        <h4>OFFICIAL WEBSITE</h4>
                        <p id="representative-website">
                            Loading...
                        </p>
                    </div>

                    <div class="contact-item">
                        <h4>OFFICE ADDRESS</h4>
                        <p id="representative-address">
                            Loading...
                        </p>
                    </div>

                    <div class="contact-item">
                        <h4>PHONE</h4>
                        <p id="representative-phone">
                            Loading...
                        </p>
                    </div>

                    <div class="contact-item">
                        <h4>EMAIL / CONTACT FORM</h4>
                        <p id="representative-contact">
                            Loading...
                        </p>
                    </div>

                </section>


                <!-- Area Represented -->
                <section class="card area-card">

                    <h3>Area Represented</h3>

                    <h4 id="district-name">
                        Loading district...
                    </h4>

                    <p id="district-description">
                        Geographic area represented by this member.
                    </p>

                    <h4>Counties</h4>

                    <ul id="county-list">
                        <li>Loading county information...</li>
                    </ul>

                    

                </section>

            </div>

        </div>

    </main>

<?php wp_footer(); ?>
</body>
</html>
