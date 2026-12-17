<?php defined('ABSPATH') || exit; ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
    <div class="site-banner"></div>
    <h1 id = "title">Congressional Data Directory</h1>
    <div class="yellow-divider"></div>
   <div class="zipdiv">
      <h2>Find Congress Member by Committee</h2>
      <form action="<?php echo esc_url(home_url('/')); ?>" method="get">
         <input type="text" name="ncapa_committee" list="committeeOptions" autocomplete="off" placeholder="Committee code" required aria-label="Committee code">
         <datalist id="committeeOptions"></datalist>
         <button type="submit">Find</button>
      </form>
   </div>
    <p><a href="<?php echo esc_url(home_url('/')); ?>">← Back to the map</a></p>
    <div id="fullList">
        <h2 id="committeeHeading"></h2>
        <div id="committeeResults" class="full-grid"></div>
    </div>
    <?php wp_footer(); ?>
</body>
</html>