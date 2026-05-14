import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'
import { APP_URL } from '@/lib/constants'

export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { priceId } = body as { priceId?: string }

    if (!priceId || typeof priceId !== 'string' || priceId.trim().length === 0) {
      return Response.json({ error: 'ID-ul prețului este obligatoriu.' }, { status: 400 })
    }

    // Look up or create Stripe customer
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()

    let customerId = subscription?.stripe_customer_id as string | undefined

    if (!customerId) {
      // Fetch user profile for name/email metadata
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

      const customer = await stripe.customers.create({
        email: user.email,
        name: profile?.full_name ?? undefined,
        metadata: { userId: user.id },
      })

      customerId = customer.id

      // Upsert the customer id
      await supabase
        .from('user_subscriptions')
        .upsert(
          { user_id: user.id, stripe_customer_id: customerId },
          { onConflict: 'user_id' }
        )
    }

    const appUrl = APP_URL

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/preturi?checkout=cancelled`,
      client_reference_id: user.id,
      metadata: { userId: user.id },
      subscription_data: { metadata: { userId: user.id } },
      billing_address_collection: 'required',
      allow_promotion_codes: true,
      locale: 'ro',
    })

    if (!session.url) {
      return Response.json(
        { error: 'Nu s-a putut crea sesiunea de plată.' },
        { status: 500 }
      )
    }

    return Response.json({ url: session.url })
  } catch (error) {
    console.error('[POST /api/stripe/checkout]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
