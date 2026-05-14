import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/sidebar'
import Providers from '@/components/layout/providers'

export default async function AdminLayout({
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
    .select('is_admin, full_name')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) {
    redirect('/dashboard')
  }

  return (
    <Providers>
      <div className="flex h-screen overflow-hidden bg-[#090e1a]">
        <AdminSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar */}
          <header className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-slate-800/60 bg-[#0d1117]">
            <div />
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">Admin:</span>
              <span className="text-sm font-semibold text-slate-300">
                {profile.full_name ?? user.email}
              </span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                {(profile.full_name ?? user.email ?? 'A')
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </Providers>
  )
}
