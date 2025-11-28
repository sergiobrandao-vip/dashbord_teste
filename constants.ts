
import { Subscriber, SubscriptionStatus, WebhookLog } from './types';

// Helper para gerar datas relativas (ex: hoje, 5 dias atrás, 2 meses atrás)
const getDateDaysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

export const MOCK_SUBSCRIBERS: Subscriber[] = [
  {
    id: 'sub_1',
    name: 'Alice Wonderland',
    email: 'alice@example.com',
    telegramHandle: '@alice_w',
    channel: 'Canal VIP Gold',
    status: SubscriptionStatus.ACTIVE,
    planValue: 2990,
    joinDate: getDateDaysAgo(2), // Entrou a 2 dias (Esta semana)
    lastPaymentDate: getDateDaysAgo(2),
  },
  {
    id: 'sub_2',
    name: 'Bob Builder',
    email: 'bob@example.com',
    telegramHandle: '@bob_builds',
    channel: 'Mentoria Crypto',
    status: SubscriptionStatus.PAST_DUE,
    planValue: 2990,
    joinDate: getDateDaysAgo(45), // Entrou a 45 dias (Mês passado)
    lastPaymentDate: getDateDaysAgo(15),
  },
  {
    id: 'sub_3',
    name: 'Charlie Chocolate',
    email: 'charlie@example.com',
    telegramHandle: '@charlie_factory',
    channel: 'Canal VIP Gold',
    status: SubscriptionStatus.CANCELED,
    planValue: 4990,
    joinDate: getDateDaysAgo(100), // Entrou a 100 dias (Este ano)
    lastPaymentDate: getDateDaysAgo(70),
  },
  {
    id: 'sub_4',
    name: 'Diana Prince',
    email: 'diana@amazon.com',
    telegramHandle: '@wonder_diana',
    channel: 'Mentoria Crypto',
    status: SubscriptionStatus.ACTIVE,
    planValue: 9900,
    joinDate: getDateDaysAgo(5), // Entrou a 5 dias (Esta semana)
    lastPaymentDate: getDateDaysAgo(5),
  },
  {
    id: 'sub_5',
    name: 'Evan Almighty',
    email: 'evan@ark.com',
    telegramHandle: '@evan_ark',
    channel: 'Canal VIP Gold',
    status: SubscriptionStatus.ACTIVE,
    planValue: 2990,
    joinDate: getDateDaysAgo(20), // Entrou a 20 dias (Este mês)
    lastPaymentDate: getDateDaysAgo(20),
  },
  {
    id: 'sub_6',
    name: 'Frank Castle',
    email: 'frank@punisher.com',
    telegramHandle: '@punisher_ops',
    channel: 'Sinais Forex',
    status: SubscriptionStatus.ACTIVE,
    planValue: 15000,
    joinDate: getDateDaysAgo(1), // Entrou ontem (Esta semana)
    lastPaymentDate: getDateDaysAgo(1),
  },
  {
    id: 'sub_7',
    name: 'Gwen Stacy',
    email: 'gwen@spider.com',
    telegramHandle: '@ghost_spider',
    channel: 'Sinais Forex',
    status: SubscriptionStatus.ACTIVE,
    planValue: 15000,
    joinDate: getDateDaysAgo(10), // Entrou a 10 dias (Este mês)
    lastPaymentDate: getDateDaysAgo(10),
  }
];

export const INITIAL_LOGS: WebhookLog[] = [
  {
    id: 'log_1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    type: 'payment_succeeded',
    source: 'stripe',
    message: 'Pagamento recebido de alice@example.com para o Canal VIP Gold',
    status: 'success'
  },
  {
    id: 'log_2',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    type: 'payment_failed',
    source: 'stripe',
    message: 'Falha no pagamento de bob@example.com. Aviso enviado.',
    status: 'error'
  }
];
