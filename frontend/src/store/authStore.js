import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (authResponse) => {
        localStorage.setItem('accessToken', authResponse.accessToken)
        localStorage.setItem('refreshToken', authResponse.refreshToken)
        set({
          user: {
            id: authResponse.userId,
            name: authResponse.name,
            email: authResponse.email,
            roles: authResponse.roles,
          },
          accessToken: authResponse.accessToken,
          refreshToken: authResponse.refreshToken,
          isAuthenticated: true,
        })
      },

      logout: () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
      },

      hasRole: (role) => {
        const { user } = get()
        return user?.roles?.includes(role) ?? false
      },

      hasAnyRole: (...roles) => {
        const { user } = get()
        return roles.some(r => user?.roles?.includes(r)) ?? false
      },
    }),
    {
      name: 'hotel-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

export default useAuthStore
