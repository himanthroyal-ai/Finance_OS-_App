import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
});

// Response interceptor – redirect to login on 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (typeof window !== 'undefined' && error?.response?.status === 401) {
            const path = window.location.pathname;
            if (!path.startsWith('/auth')) {
                window.location.href = '/auth/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
    register: (data: { name: string; email: string; password: string }) =>
        api.post('/api/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/api/auth/login', data),
    logout: () => api.post('/api/auth/logout'),
    me: () => api.get('/api/auth/me'),
    googleUrl: () => 'http://localhost:5000/api/auth/google',
};

// ─── Finance ──────────────────────────────────────────────────────────────────
export const financeApi = {
    summary: () => api.get('/api/finance/summary'),
    onboarding: (data: any) => api.post('/api/finance/onboarding', data),
    income: () => api.get('/api/finance/income'),
    addIncome: (data: any) => api.post('/api/finance/income', data),
    deleteIncome: (id: string) => api.delete(`/api/finance/income/${id}`),
    expenses: () => api.get('/api/finance/expenses'),
    addExpense: (data: any) => api.post('/api/finance/expenses', data),
    deleteExpense: (id: string) => api.delete(`/api/finance/expenses/${id}`),
    loans: () => api.get('/api/finance/loans'),
    addLoan: (data: any) => api.post('/api/finance/loans', data),
    goals: () => api.get('/api/finance/goals'),
    addGoal: (data: any) => api.post('/api/finance/goals', data),
    updateGoal: (id: string, savedAmount: number) =>
        api.patch(`/api/finance/goals/${id}`, { savedAmount }),
    investments: () => api.get('/api/finance/investments'),
    addInvestment: (data: any) => api.post('/api/finance/investments', data),
};

// ─── Automation ───────────────────────────────────────────────────────────────
export const automationApi = {
    allocate: () => api.get('/api/automation/allocate'),
    simulate: (data: any) => api.post('/api/automation/simulate', data),
    sipCalculator: (params: { monthlyAmount: number; rate: number; years: number }) =>
        api.get('/api/automation/sip-calculator', { params }),
    emiSchedule: (loanId: string) => api.get(`/api/automation/emi-schedule/${loanId}`),
    snowballVsAvalanche: (extraPayment?: number) =>
        api.get('/api/automation/snowball-vs-avalanche', { params: { extraPayment } }),
};

// ─── AI ───────────────────────────────────────────────────────────────────────
export const aiApi = {
    advisor: (message: string, context?: any) =>
        api.post('/api/ai/advisor', { message, context }),
};

// ─── Stripe ───────────────────────────────────────────────────────────────────
export const stripeApi = {
    subscription: () => api.get('/api/stripe/subscription'),
    createCheckout: (plan: 'monthly' | 'yearly') =>
        api.post('/api/stripe/create-checkout', { plan }),
    cancel: () => api.post('/api/stripe/cancel'),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
    users: () => api.get('/api/admin/users'),
    stats: () => api.get('/api/admin/stats'),
};
