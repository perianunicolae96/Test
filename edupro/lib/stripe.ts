import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
  typescript: true,
})

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------
export type PlanKey = 'FREE' | 'PREMIUM' | 'PRO'

export interface PlanDetails {
  name: string
  nameRo: string
  description: string
  price: number // RON/month
  priceId: string
  features: string[]
  limits: {
    summariesPerMonth: number
    flashcardsPerMonth: number
    quizzesPerMonth: number
    mockExamsPerMonth: number
    storageGB: number
  }
  popular?: boolean
}

export const PLANS: Record<PlanKey, PlanDetails> = {
  FREE: {
    name: 'Free',
    nameRo: 'Gratuit',
    description: 'Perfect pentru a începe',
    price: 0,
    priceId: '',
    features: [
      '5 rezumate pe lună',
      '20 flashcard-uri pe lună',
      '3 teste pe lună',
      '1 simulare de examen pe lună',
      'Acces la comunitate',
      'Suport prin email',
    ],
    limits: {
      summariesPerMonth: 5,
      flashcardsPerMonth: 20,
      quizzesPerMonth: 3,
      mockExamsPerMonth: 1,
      storageGB: 0.5,
    },
  },
  PREMIUM: {
    name: 'Premium',
    nameRo: 'Premium',
    description: 'Ideal pentru elevi serioși',
    price: 29,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID ?? '',
    popular: true,
    features: [
      'Rezumate nelimitate',
      'Flashcard-uri nelimitate',
      '30 teste pe lună',
      '10 simulări de examen pe lună',
      'Tutor AI personalizat',
      'Statistici de progres avansate',
      'Export PDF',
      'Suport prioritar',
    ],
    limits: {
      summariesPerMonth: -1, // -1 = unlimited
      flashcardsPerMonth: -1,
      quizzesPerMonth: 30,
      mockExamsPerMonth: 10,
      storageGB: 5,
    },
  },
  PRO: {
    name: 'Pro',
    nameRo: 'Pro',
    description: 'Pentru performanță maximă',
    price: 59,
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? '',
    features: [
      'Tot ce include Premium',
      'Teste și simulări nelimitate',
      'Acces API',
      'Integrare Google Classroom',
      'Rapoarte detaliate pentru profesori',
      'Cont multi-utilizator (până la 5)',
      'Manager de cont dedicat',
      'SLA garantat 99.9%',
    ],
    limits: {
      summariesPerMonth: -1,
      flashcardsPerMonth: -1,
      quizzesPerMonth: -1,
      mockExamsPerMonth: -1,
      storageGB: 20,
    },
  },
}

// ---------------------------------------------------------------------------
// createCheckoutSession
// ---------------------------------------------------------------------------
export async function createCheckoutSession(
  userId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string
): Promise<string> {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: userId,
    metadata: {
      userId,
    },
    subscription_data: {
      metadata: {
        userId,
      },
    },
    billing_address_collection: 'required',
    allow_promotion_codes: true,
    locale: 'ro',
  })

  if (!session.url) {
    throw new Error('Nu s-a putut crea sesiunea de plată. Te rugăm să încerci din nou.')
  }

  return session.url
}

// ---------------------------------------------------------------------------
// createBillingPortalSession
// ---------------------------------------------------------------------------
export async function createBillingPortalSession(
  customerId: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })

  return session.url
}

// ---------------------------------------------------------------------------
// getSubscriptionStatus
// ---------------------------------------------------------------------------
export async function getSubscriptionStatus(subscriptionId: string): Promise<string> {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  return subscription.status
}
