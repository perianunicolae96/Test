import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/dashboard/sidebar'
import DashboardHeader from '@/components/dashboard/header'
import Providers from '@/components/layout/providers'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/autentificare')
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('full_name, avatar_url, xp_points, level, current_streak, subscription_plan')
    .eq('id', user.id)
    .single()

  return (
    <Providers>
      <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0a0f1e]">
        <DashboardSidebar
          userName={profile?.full_name ?? user.email ?? 'Utilizator'}
          userEmail={user.email ?? ''}
          avatarUrl={profile?.avatar_url ?? null}
          plan={profile?.subscription_plan ?? 'free'}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <DashboardHeader
            userName={profile?.full_name ?? user.email ?? 'Utilizator'}
            avatarUrl={profile?.avatar_url ?? null}
            xp={profile?.xp_points ?? 0}
            level={profile?.level ?? 1}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </Providers>
  )
}
