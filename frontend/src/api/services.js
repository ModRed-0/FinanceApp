import api from './client'

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
  update:   (data) => api.put('/auth/profile', data),
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardAPI = {
  summary: () => api.get('/dashboard/summary'),
}

// ─── Income ──────────────────────────────────────────────────────────────────
export const incomeAPI = {
  getAll:    ()                    => api.get('/incomes'),
  getMonth:  (month, year)         => api.get(`/incomes/monthly?month=${month}&year=${year}`),
  getById:   (id)                  => api.get(`/incomes/${id}`),
  create:    (data)                => api.post('/incomes', data),
  update:    (id, data)            => api.put(`/incomes/${id}`, data),
  delete:    (id)                  => api.delete(`/incomes/${id}`),
}

// ─── Expense ─────────────────────────────────────────────────────────────────
export const expenseAPI = {
  getAll:   ()             => api.get('/expenses'),
  getMonth: (month, year)  => api.get(`/expenses/monthly?month=${month}&year=${year}`),
  getById:  (id)           => api.get(`/expenses/${id}`),
  create:   (data)         => api.post('/expenses', data),
  update:   (id, data)     => api.put(`/expenses/${id}`, data),
  delete:   (id)           => api.delete(`/expenses/${id}`),
}

// ─── Budget ──────────────────────────────────────────────────────────────────
export const budgetAPI = {
  getAll:   ()             => api.get('/budgets'),
  getMonth: (month, year)  => api.get(`/budgets/monthly?month=${month}&year=${year}`),
  create:   (data)         => api.post('/budgets', data),
  update:   (id, data)     => api.put(`/budgets/${id}`, data),
  delete:   (id)           => api.delete(`/budgets/${id}`),
}

// ─── Savings Goals ───────────────────────────────────────────────────────────
export const savingsAPI = {
  getAll:      ()             => api.get('/savings-goals'),
  create:      (data)         => api.post('/savings-goals', data),
  update:      (id, data)     => api.put(`/savings-goals/${id}`, data),
  contribute:  (id, amount)   => api.post(`/savings-goals/${id}/contribute`, { amount }),
  delete:      (id)           => api.delete(`/savings-goals/${id}`),
}

// ─── Bill Reminders ──────────────────────────────────────────────────────────
export const billsAPI = {
  getAll:    ()        => api.get('/bills'),
  upcoming:  (days=7)  => api.get(`/bills/upcoming?days=${days}`),
  create:    (data)    => api.post('/bills', data),
  update:    (id, data)=> api.put(`/bills/${id}`, data),
  markPaid:  (id)      => api.patch(`/bills/${id}/pay`),
  delete:    (id)      => api.delete(`/bills/${id}`),
}
