import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [cartCount, setCartCount] = useState(0);

    const API_URL = 'http://localhost:8080/api';

    useEffect(() => {
        const savedToken = localStorage.getItem('farmfresh_token');
        const savedUser = localStorage.getItem('farmfresh_user');
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
    }, []);

    useEffect(() => {
        if (user && user.userType === 'CUSTOMER') {
            refreshCartCount();
        } else {
            setCartCount(0);
        }
    }, [user, token]);

    const apiFetch = async (endpoint, options = {}) => {
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        try {
            const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
            if (response.status === 401) { logout(); return null; }
            const data = await response.json().catch(() => null);
            if (!response.ok) throw new Error(data?.message || `Request failed (${response.status})`);
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    };

    const refreshCartCount = async () => {
        if (!token || !user || user.userType !== 'CUSTOMER') {
            setCartCount(0);
            return;
        }
        try {
            const data = await apiFetch('/cart');
            if (data) setCartCount(data.length);
        } catch (e) { /* silent */ }
    };

    const login = (userData, userToken) => {
        setUser(userData);
        setToken(userToken);
        localStorage.setItem('farmfresh_token', userToken);
        localStorage.setItem('farmfresh_user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        setCartCount(0);
        localStorage.removeItem('farmfresh_token');
        localStorage.removeItem('farmfresh_user');
    };

    return (
        <AuthContext.Provider value={{ user, token, cartCount, refreshCartCount, apiFetch, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
