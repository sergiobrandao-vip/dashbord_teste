

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  UNPAID = 'unpaid'
}

export interface Subscriber {
  id: string;
  name: string;
  email: string;
  telegramHandle: string;
  channel: string; // Novo: Nome do canal (ex: VIP, Mentoria)
  status: SubscriptionStatus;
  planValue: number; // in cents
  joinDate: string; // ISO string
  lastPaymentDate: string; // ISO string
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  type: 'payment_succeeded' | 'payment_failed' | 'subscription_deleted' | 'member_joined' | 'member_left' | 'email_sent';
  source: 'stripe' | 'telegram' | 'mailchimp';
  message: string;
  status: 'success' | 'error' | 'info';
}

export interface AppConfig {
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  telegramBotToken: string;
  telegramChannelId: string; // ID do canal principal (padrão)
  mailchimpApiKey: string;
  mailchimpAudienceId: string;
}

export enum TimeRange {
  TODAY = 'today',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year'
}

export enum AdminRole {
  OWNER = 'owner',
  EDITOR = 'editor'
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  addedAt: string;
}