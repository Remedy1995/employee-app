import { createContext, useContext, useReducer, useCallback, useMemo } from 'react'

const AuthContext = createContext(null)

const VALID_USERNAME = 'testuser'
const VALID_PASSWORD = 'Test123'

const initialState = {
    isAuthenticated: false,
    user: null,
    error: null,
}

function authReducer(state, action) {
    switch (action.type) {
        case 'LOGIN_SUCCESS':
            return { isAuthenticated: true, user: action.payload, error: null }
        case 'LOGIN_FAILURE':
            return { ...state, isAuthenticated: false, user: null, error: action.payload }
        case 'LOGOUT':
            return { ...initialState }
        case 'CLEAR_ERROR':
            return { ...state, error: null }
        default:
            return state
    }
}

export function AuthProvider({ children }) {
    const [state, dispatch] = useReducer(authReducer, initialState)

    const login = useCallback((username, password) => {
        if (!username || !password) {
            dispatch({ type: 'LOGIN_FAILURE', payload: 'Please enter both username and password' })
            return false
        }
        if (username === VALID_USERNAME && password === VALID_PASSWORD) {
            dispatch({ type: 'LOGIN_SUCCESS', payload: { username } })
            return true
        }
        dispatch({ type: 'LOGIN_FAILURE', payload: 'Invalid username or password' })
        return false
    }, [])

    const logout = useCallback(() => {
        dispatch({ type: 'LOGOUT' })
    }, [])

    const clearError = useCallback(() => {
        dispatch({ type: 'CLEAR_ERROR' })
    }, [])

    const value = useMemo(
        () => ({ ...state, login, logout, clearError }),
        [state, login, logout, clearError]
    )

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export default AuthContext
