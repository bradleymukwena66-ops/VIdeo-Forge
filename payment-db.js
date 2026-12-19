import mysql from 'mysql2/promise'

let pool
let migrationPromise

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS vf_payment_events (
    event_id VARCHAR(255) NOT NULL PRIMARY KEY,
    event_type VARCHAR(120) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`,
  `CREATE TABLE IF NOT EXISTS vf_entitlements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    customer_key VARCHAR(191) NOT NULL,
    email VARCHAR(320) NULL,
    plan_key VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL,
    source_key VARCHAR(255) NOT NULL UNIQUE,
    stripe_customer_id VARCHAR(255) NULL,
    stripe_checkout_session_id VARCHAR(255) NULL,
    stripe_subscription_id VARCHAR(255) NULL,
    stripe_payment_intent_id VARCHAR(255) NULL,
    current_period_end DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX vf_entitlements_customer_idx (customer_key),
    INDEX vf_entitlements_email_idx (email),
    INDEX vf_entitlements_subscription_idx (stripe_subscription_id)
  ) ENGINE=InnoDB`
]

function mysqlDate(unixSeconds) {
  if (!unixSeconds) return null
  return new Date(Number(unixSeconds) * 1000).toISOString().slice(0, 19).replace('T', ' ')
}

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL)
}

export async function getDatabase() {
  if (!databaseConfigured()) return null
  if (!pool) {
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 4,
      maxIdle: 2,
      idleTimeout: 240000,
      enableKeepAlive: true
    })
  }
  if (!migrationPromise) {
    migrationPromise = Promise.all(schemaStatements.map((statement) => pool.query(statement)))
  }
  await migrationPromise
  return pool
}

export async function recordStripeEvent(event) {
  const db = await getDatabase()
  if (!db) return true
  try {
    await db.execute('INSERT INTO vf_payment_events (event_id, event_type) VALUES (?, ?)', [event.id, event.type])
    return true
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') return false
    throw error
  }
}

export async function saveCheckoutEntitlement(session, planKey) {
  const db = await getDatabase()
  if (!db) return
  const customerKey = String(session.client_reference_id || session.metadata?.customer_key || 'unknown')
  const email = session.customer_details?.email || session.customer_email || null
  const status = session.payment_status === 'paid' || session.mode === 'subscription' ? 'active' : 'pending'
  const values = [customerKey, email, planKey, status, `checkout:${session.id}`, session.customer || null, session.id, session.subscription || null, session.payment_intent || null]
  await db.execute(
    `INSERT INTO vf_entitlements (customer_key, email, plan_key, status, source_key, stripe_customer_id, stripe_checkout_session_id, stripe_subscription_id, stripe_payment_intent_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE email = VALUES(email), status = VALUES(status), stripe_customer_id = VALUES(stripe_customer_id), stripe_subscription_id = VALUES(stripe_subscription_id), stripe_payment_intent_id = VALUES(stripe_payment_intent_id)`,
    values
  )
}

export async function saveSubscriptionEntitlement(subscription, planKey) {
  const db = await getDatabase()
  if (!db) return
  const customerKey = String(subscription.metadata?.customer_key || 'unknown')
  const status = String(subscription.status || 'unknown')
  await db.execute(
    `INSERT INTO vf_entitlements (customer_key, plan_key, status, source_key, stripe_customer_id, stripe_subscription_id, current_period_end)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE customer_key = VALUES(customer_key), plan_key = VALUES(plan_key), status = VALUES(status), stripe_customer_id = VALUES(stripe_customer_id), current_period_end = VALUES(current_period_end)`,
    [customerKey, planKey, status, `subscription:${subscription.id}`, subscription.customer || null, subscription.id, mysqlDate(subscription.current_period_end)]
  )
}

export async function listEntitlements(customerKey) {
  const db = await getDatabase()
  if (!db || !customerKey) return []
  const [rows] = await db.execute(
    `SELECT plan_key, status, current_period_end, created_at
     FROM vf_entitlements
     WHERE customer_key = ? AND status IN ('active', 'trialing', 'paid')
     ORDER BY created_at DESC`,
    [String(customerKey)]
  )
  return rows
}
