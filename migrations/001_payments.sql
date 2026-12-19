CREATE TABLE IF NOT EXISTS vf_payment_events (
  event_id VARCHAR(255) NOT NULL PRIMARY KEY,
  event_type VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vf_entitlements (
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
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vf_site_reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_key VARCHAR(191) NOT NULL UNIQUE,
  display_name VARCHAR(80) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text VARCHAR(600) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX vf_site_reviews_status_created_idx (status, created_at)
) ENGINE=InnoDB;
