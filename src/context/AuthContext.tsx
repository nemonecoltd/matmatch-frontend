'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User, Session } from '@supabase/supabase-js'

type AuthContextType = {
  user: User | null
  session: Session | null
  isLoading: boolean
  signInWithGoogle: (returnTo?: string) => Promise<void>
  signInWithNaver: (returnTo?: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabaseRef = useRef(createClient())

  useEffect(() => {
    const supabase = supabaseRef.current

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // returnTo: 로그인 뒤 돌아올 전체 주소(같은 도메인). 생략하면 사이트 홈. 인증 센터가 nemoneai.com 하위 주소만 허용한다.
  const signInWithGoogle = async (returnTo?: string) => {
    // 통합 인증 센터로 리다이렉트
    const authUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3002';
    // 로그인 완료 후 되돌아올 주소를 next 파라미터로 넘김
    const currentUrl = typeof returnTo === 'string' && returnTo.startsWith(window.location.origin + '/') ? returnTo : window.location.origin;
    window.location.href = `${authUrl}/login?next=${encodeURIComponent(currentUrl)}`;
  }

  const signInWithNaver = async (returnTo?: string) => {
    // 통합 인증 센터로 리다이렉트
    const authUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3002';
    const currentUrl = typeof returnTo === 'string' && returnTo.startsWith(window.location.origin + '/') ? returnTo : window.location.origin;
    window.location.href = `${authUrl}/login?provider=naver&next=${encodeURIComponent(currentUrl)}`;
  }

  const signOut = async () => {
    await supabaseRef.current.auth.signOut()
    window.location.href = '/'
  }

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signInWithGoogle, signInWithNaver, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
