<?php defined('ABSPATH') || exit; ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>

   <html>
<head>
</head>
<body>
   <div class="site-banner"></div>
<h1 id = "title">Congressional Data Directory</h1>
<div class="yellow-divider"></div>
   <div class = "zipdiv">
      <h2>Enter Your ZIP Code To Find Your House Representative</h2>
      <form action="<?php echo esc_url(home_url('/')); ?>" method="get">
    <input type="text" name="ncapa_zip" maxlength="5"
           inputmode="numeric" pattern="\d{5}" required>
    <button type="submit">Find</button>
</form>
   </div>
<div id = "bottom">
<h2 id="zipHeading"></h2>
<div id="zipResults"></div>
</div>
</body>
</html>


<?php wp_footer(); ?>
</body>
</html>