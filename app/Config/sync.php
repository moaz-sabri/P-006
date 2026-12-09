<?php
declare(strict_types=1);

// Synced stores for the tam-sync module (Foundation): domain/schema.js STORES + settings
// (currency and opening balance are data, not device preferences). store => largest record in bytes.
$record = 65536;

return [
    'stores' => array_fill_keys(['transactions', 'recurring', 'debts', 'payments', 'categories', 'members', 'shopGroups', 'shopItems', 'shopList', 'settings'], $record),
];
