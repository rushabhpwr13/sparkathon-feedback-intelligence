/** Interaction type + temperament metadata for the simulator. */

export const TOPIC_OPTIONS = [
  { value: 'billing', label: 'Billing dispute' },
  { value: 'tech', label: 'Technical support & troubleshooting' },
  { value: 'order', label: 'Order status & tracking' },
  { value: 'cancel', label: 'Cancellation & retention' },
  { value: 'refund', label: 'Refund request' },
  { value: 'access', label: 'Account access & password reset' },
  { value: 'complaint', label: 'Complaint & escalation' },
  { value: 'upgrade', label: 'Upgrade & plan change' },
  { value: 'delivery', label: 'Delivery issue & damaged item' },
  { value: 'product', label: 'Product information & recommendation' },
  { value: 'warranty', label: 'Warranty & repair claim' },
  { value: 'subscription', label: 'Subscription & renewal' },
  { value: 'fraud', label: 'Fraud & security concern' },
];

/** Short display names (used in the summary modal + survey prompt). */
export const TOPIC_NAMES = {
  billing: 'Billing dispute',
  tech: 'Technical support',
  order: 'Order status & tracking',
  cancel: 'Cancellation & retention',
  refund: 'Refund request',
  access: 'Account access & reset',
  complaint: 'Complaint & escalation',
  upgrade: 'Upgrade & plan change',
  delivery: 'Delivery issue',
  product: 'Product information',
  warranty: 'Warranty & repair',
  subscription: 'Subscription & renewal',
  fraud: 'Fraud & security',
};

export const TEMPERAMENT_OPTIONS = [
  { value: 'calm', label: 'Calm' },
  { value: 'positive', label: 'Positive' },
  { value: 'frustrated', label: 'Frustrated' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'angry', label: 'Angry' },
  { value: 'anxious', label: 'Anxious' },
  { value: 'impatient', label: 'Impatient' },
];
