<?php
$cfg['Servers'][1]['auth_type'] = 'cookie';
$cfg['Servers'][1]['host'] = 'mysql';
$cfg['Servers'][1]['port'] = 3306;
$cfg['Servers'][1]['compress'] = false;
$cfg['Servers'][1]['AllowNoPassword'] = false;
$cfg['blowfish_secret'] = 'H2OxcGXxflSd8JwrwVlh6KW6s2rER63i';

// Fix for cookie issues with HTTP
$cfg['ForceSSL'] = false;
$cfg['CookieSameSite'] = 'Lax';
$cfg['SessionSavePath'] = '/tmp';

// Allow HTTP cookies
ini_set('session.cookie_secure', 0);
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_samesite', 'Lax');
?>