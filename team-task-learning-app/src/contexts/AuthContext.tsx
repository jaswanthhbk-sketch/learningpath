import React, { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase, Profile } from '@/lib/supabase'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

interface AuthContextType {
  user: User | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string, role: 'admin' | 'member') => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [authInitialized, setAuthInitialized] = useState(false)

  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      if (authInitialized) {
        return
      }
      
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error('Session error:', sessionError)
        }
        
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setLoading(false)
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
        toast.error('Authentication error occurred')
        setLoading(false)
      } finally {
        setAuthInitialized(true)
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log('Auth state changed:', _event, session?.user?.email)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [authInitialized])

  const fetchProfile = async (userId: string) => {
    try {
      // First try to get profile from profiles table with a timeout
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error fetching profile from table:', error)
        toast.error('Failed to load user profile')
      }
      
      if (data) {
        setProfile(data)
      } else {
        // If no profile found, create a basic one from user metadata
        const { data: userData, error: userError } = await supabase.auth.getUser()
        if (!userError && userData?.user) {
          const basicProfile: Profile = {
            id: userData.user.id,
            email: userData.user.email || '',
            full_name: userData.user.user_metadata?.full_name || 'User',
            role: userData.user.user_metadata?.role || 'member',
            created_at: new Date().toISOString()
          }
          setProfile(basicProfile)
        } else {
          console.error('No profile found for user:', userId)
          toast.error('User profile not found')
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Failed to load user profile')
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })
      
      if (error) throw error
      
      // Fetch profile immediately after successful login
      if (data.user) {
        await fetchProfile(data.user.id)
      }
    } catch (error: any) {
      setLoading(false)
      toast.error(error.message || 'Failed to sign in')
      throw error
    }
  }

  const signUp = async (email: string, password: string, fullName: string, role: 'admin' | 'member') => {
    try {
      // Sign up with email auto-confirm for demo purposes
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          },
          emailRedirectTo: window.location.origin
        }
      })
      
      if (error) throw error
      
      if (data.user) {
        // Check if profile already exists to prevent duplicate key error
        const { data: existingProfile, error: fetchError } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', data.user.id)
          .maybeSingle();
        
        if (fetchError) {
          console.error('Error checking existing profile:', fetchError);
        }
        
        // Only create profile if it doesn't exist
        if (!existingProfile) {
          // Create profile data from user metadata
          const profileData: Profile = {
            id: data.user.id,
            email,
            full_name: fullName,
            role,
            created_at: new Date().toISOString(),
          }
          
          // Try to save to database using upsert (idempotent - won't fail on duplicate)
          try {
            const { error: upsertError } = await supabase
              .from('profiles')
              .upsert(profileData, { onConflict: 'id' });
            
            if (upsertError) {
              console.error('Profile upsert error:', upsertError);
              // Don't throw error here, as we can still proceed with authentication
              // The profile will be created from user metadata in fetchProfile
            } else {
              console.log('Profile saved successfully');
            }
          } catch (upsertError: any) {
            console.error('Profile creation error:', upsertError);
            // Continue anyway - profile will be available from metadata
          }
        }
        
        // Set profile in state and user
        const profileData: Profile = {
          id: data.user.id,
          email,
          full_name: fullName,
          role,
          created_at: new Date().toISOString(),
        };
        setProfile(profileData);
        setUser(data.user);
      }
    } catch (error) {
      throw error;
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      setProfile(null)
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign out')
      throw error
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}