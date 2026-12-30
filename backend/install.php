<?php
// Run inside the WordPress container, before publishing the reverse proxy.
if (PHP_SAPI !== 'cli') exit;
$site = getenv('STRIKE_SITE');
$_SERVER['HTTP_HOST'] = parse_url($site, PHP_URL_HOST);
$_SERVER['REQUEST_URI'] = '/';
$_SERVER['HTTPS'] = str_starts_with($site, 'https://') ? 'on' : 'off';
$_SERVER['SERVER_PROTOCOL'] = 'HTTP/1.1';
define('WP_INSTALLING', true);
require getcwd().'/wp-load.php';
require_once ABSPATH.'wp-admin/includes/upgrade.php';
if (is_blog_installed()) {
    if (untrailingslashit(get_option('siteurl')) !== $site) {
        fwrite(STDERR, "Existing site URL differs. Migrate the site before changing domains.\n");
        exit(1);
    }
    wp_upgrade();
    echo "Existing WordPress installation preserved.\n";
    exit;
}
[$login,$email,$password] = explode("\n", trim(stream_get_contents(STDIN)), 3);
if (!is_email($email) || !validate_username($login) || strlen($password) < 24) {
    fwrite(STDERR, "Invalid administrator details.\n");
    exit(1);
}
$result = wp_install('STRIKE', $login, $email, false, '', $password);
if (is_wp_error($result) || !is_numeric($result['user_id'] ?? null)) exit(1);
update_option('siteurl', $site);
update_option('home', $site);
update_option('default_comment_status','closed');
echo "WordPress initialized.\n";
