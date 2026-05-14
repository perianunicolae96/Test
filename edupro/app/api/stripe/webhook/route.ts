import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

function planTypeFromPriceId(priceId: string): 'free' | 'premium' | 'pro' {
  const premiumIds = [
    process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID,
    process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID,
  ]
  const proIds = [
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    process.env.STRIPE_PRO_YEARLY_PRICE_ID,
  ]
  if (premiumIds.includes(priceId)) return 'premium'
  if (proIds.includes(priceId)) return 'pro'
  return 'free'
}

function getPeriodDates(sub: Stripe.Subscription): { start: string | null; end: string | null } {
  // Stripe 2026 API: billing.current_period | Older API: current_period_start/end
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const s = sub as any
  const start = s.billing?.current_period?.start ?? s.current_period_start ?? null
  const end = s.billing?.current_period?.end ?? s.current_period_end ?? null
  return {
    start: start ? new Date(Number(start) * 1000).toISOString() : null,
    end: end ? new Date(Number(end) * 1000).toISOString() : null,
  }
}

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return new Response('Missing stripe-signature header', { status: 400 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('[webhook] STRIPE_WEBHOOK_SECRET is not set')
    return new Response('Webhook secret not configured', { status: 500 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid signature'
    console.error('[webhook] constructEvent error:', message)
    return new Response(`Webhook Error: ${message}`, { status: 400 })
  }

  const supabase = await createClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId ?? session.client_reference_id
        if (!userId) break

        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : (session.subscription as Stripe.Subscription | null)?.id

        if (!subscriptionId) break

        const subscription = await stripe.subscriptions.retrieve(subscriptionId)
        const priceId = subscription.items.data[0]?.price.id ?? ''
        const plan = planTypeFromPriceId(priceId)
        const { start, end } = getPeriodDates(subscription)

        await supabase.from('subscriptions').upsert({
          user_id: userId,
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: subscriptionId,
          stripe_price_id: priceId,
          plan,
          status: subscription.status as string,
          current_period_start: start,
          current_period_end: end,
          cancel_at_period_end: subscription.cancel_at_period_end,
        }, { onConflict: 'user_id' })

        await supabase.from('user_profiles')
          .update({ subscription_plan: plan })
          .eq('id', userId)

        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string
        const priceId = subscription.items.data[0]?.price.id ?? ''
        const plan = planTypeFromPriceId(priceId)
        const { start, end } = getPeriodDates(subscription)

        const { data: existingSub } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single()

        const userId = subscription.metadata?.userId ?? existingSub?.user_id
        if (!userId) break

        await supabase.from('subscriptions').update({
          stripe_subscription_id: subscription.id,
          stripe_price_id: priceId,
          plan,
          status: subscription.status as string,
          current_period_start: start,
          current_period_end: end,
          cancel_at_period_end: subscription.cancel_at_period_end,
        }).eq('user_id', userId)

        await supabase.from('user_profiles')
          .update({ subscription_plan: plan })
          .eq('id', userId)

        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: existingSub } = await supabase
          .from('subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single()

        const userId = subscription.metadata?.userId ?? existingSub?.user_id

        await supabase.from('subscriptions').update({
          plan: 'free',
          status: 'canceled',
          stripe_subscription_id: null,
          stripe_price_id: null,
          cancel_at_period_end: false,
        }).eq('stripe_customer_id', customerId)

        if (userId) {
          await supabase.from('user_profiles')
            .update({ subscription_plan: 'free' })
            .eq('id', userId)
        }

        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const inv = invoice as any
        const subscriptionId =
          typeof inv.subscription === 'string'
            ? inv.subscription
            : inv.subscription?.id ?? inv.lines?.data?.[0]?.subscription

        if (!subscriptionId) break

        await supabase.from('subscriptions')
          .update({ status: 'past_due' })
          .eq('stripe_subscription_id', subscriptionId)

        break
      }

      default:
        break
    }
  } catch (err) {
    console.error(`[webhook] Error processing event ${event.type}:`, err)
  }

  return Response.json({ received: true })
}
