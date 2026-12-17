# WORDPRESS CONGRESSIONAL DIRECTORY

## Technologies Used
- WordPress
- PHP
- MySQL
- HTML, CSS, and JavaScript

## Instructions
- Install XAMPP
    - In the XAMPP Control Panel, start Apache
- Install MySQL Community Edition
    - Select MySQL Community Server
    - Select the MSI Installer
    - Start MySQL through Windows Services
- Configure phpMyAdmin to connect to your MySQL server
- Open phpMyAdmin using localhost/phpmyadmin
    - Create a new database
    - Import both provided SQL files into that database
- Install WordPress using that database
- Install and activate the Code Snippets plugin in WordPress
    - Import and activate `congressional-directory.code-snippets.json`
    - Import and activate `representative-profile.code-snippets.json`
- Install the WordPress Importer plugin and import the XML file
    - Assign the imported content to your existing WordPress user
- Navigate to Pages and view the U.S. Congressional Directory page
- Render the representative profile markup in a WordPress page or template so the existing snippet can provide the database-backed AJAX configuration. Use `?state=MD&district=04` to select a profile.

## Notes
- Do not rename either of the SQL tables
- Use MySQL 8.0 or newer
- Do not start MySQL in the XAMPP Control Panel
- Representative party and county fields are not present in the supplied SQL data and are shown as unavailable.