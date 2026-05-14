import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'
import { APP_URL } from '@/lib/constants'

export async function POST(_request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json(
        { error: 'Neautentificat. Te rugăm să te autentifici.' },
        { status: 401 }
      )
    }

    // Fetch the Stripe customer id
    const { data: subscription, error: subError } = await supabase
      .from('user_subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()

    if (subError || !subscription?.stripe_customer_id) {
      return Response.json(
        { error: 'Nu am găsit un abonament activ pentru acest cont.' },
        { status: 404 }
      )
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id as string,
      return_url: `${APP_URL}/dashboard/setari`,
    })

    return Response.json({ url: portalSession.url })
  } catch (error) {
    console.error('[POST /api/stripe/portal]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
