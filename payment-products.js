export const PAYMENT_PRODUCTS = {
  prototype_pack: {
    key: 'prototype_pack',
    name: 'Prototype Launch Pack',
    description: '25 premium Godot game-planning generations plus export-ready build plans.',
    testPriceId: 'price_1UoBpUJjpvLZYAZC4ePLJkyU',
    mode: 'payment',
    unitAmount: 499,
    currency: 'usd',
    cadence: null,
    unlocks: ['25 premium generations', '3D Godot planning', 'Export-ready build plans', 'Direct tutorial and similar-game references']
  },
  forge_pro: {
    key: 'forge_pro',
    name: 'Forge Pro',
    description: 'A monthly VideoForge workspace for deeper Godot planning and live research.',
    testPriceId: 'price_1UoBpUJjpvLZYAZCIa2as8xF',
    mode: 'subscription',
    unitAmount: 799,
    currency: 'usd',
    cadence: 'month',
    unlocks: ['100 premium generations per month', 'Live YouTube tutorial search', 'Saved project history', 'Advanced 2D and 3D Godot planning', 'Ad-free studio']
  }
}

export function getPaymentProduct(key) {
  return PAYMENT_PRODUCTS[String(key || '')] || null
}
