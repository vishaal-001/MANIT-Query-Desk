const SERVER = import.meta.env.VITE_API_URL || "http://localhost:1432"
let sessionExpiryDispatched = false

class WebService {
  postCall = async (url, data) => {
    return this.request(url, {
      method: 'POST', headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
  }

  postCallWithToken = async (url, data, token) => {
    return this.request(url, {
      method: 'POST', headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })
  }

  postFormWithToken = async (url, formData, token) => this.request(url, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData })

  patchCallWithToken = async (url, data, token) => {
    return this.request(url, {
      method: 'PATCH', headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    })
  }

  deleteCallWithToken = async (url, token) => {
    return this.request(url, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    })
  }

  getCallWithToken = async (url, token) => {
    return this.request(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
    })
  }

  request = async (url, options = {}) => {
    try {
      const res = await fetch(url, options)
      const response = await res.json()
      if (res.status === 401 && !url.endsWith('/login') && !sessionExpiryDispatched) {
        sessionExpiryDispatched = true
        window.dispatchEvent(new CustomEvent('mqd:session-expired'))
      }
      if (res.ok && url.endsWith('/login')) sessionExpiryDispatched = false
      if (!res.ok) return { status: false, msg: response.msg || 'Request failed', data: null, error: null }
      return response
    } catch {
      return { status: false, msg: 'Unable to reach the server.', data: null, error: null }
    }
  }

  constructor() {
    this.URLS = {
      REGISTER: `${SERVER}/manitdesk/register`,
      REGISTER_REQUEST_OTP: `${SERVER}/manitdesk/register/request-otp`,
      REGISTER_VERIFY_OTP: `${SERVER}/manitdesk/register/verify-otp`,
      REGISTER_RESEND_OTP: `${SERVER}/manitdesk/register/resend-otp`,
      PASSWORD_RESET_REQUEST: `${SERVER}/manitdesk/password-reset/request`,
      PASSWORD_RESET_VERIFY: `${SERVER}/manitdesk/password-reset/verify`,
      LOGIN: `${SERVER}/manitdesk/login`,
      ASK_QUERY: `${SERVER}/auth/queries`,
      STUD_QUERIES: `${SERVER}/auth/queries`,
      STUDENT_DASHBOARD: `${SERVER}/auth/queries/dashboard`,
      STUDENT_QUERY: (id) => `${SERVER}/auth/queries/${id}`,
      STUDENT_UPDATE: (id) => `${SERVER}/auth/queries/${id}`,
      STUDENT_DELETE: (id) => `${SERVER}/auth/student/queries/${id}`,
      STUDENT_STATUS: (id) => `${SERVER}/auth/queries/${id}/status`,
      FACULTY_OPTIONS: `${SERVER}/auth/queries/faculty-options`,
      DEPARTMENT_FACULTY: `${SERVER}/auth/queries/department-faculty`,
      ALL_QUERIES: `${SERVER}/auth/queries`,
      FACULTY_DASHBOARD: `${SERVER}/auth/queries/dashboard`,
      FACULTY_QUERY: (id) => `${SERVER}/auth/queries/${id}`,
      FACULTY_STATUS: (id) => `${SERVER}/auth/queries/${id}/status`,
      FACULTY_MESSAGE: (id) => `${SERVER}/auth/queries/${id}/messages`,
      SEND_ANSWER: `${SERVER}/auth/faculty/sendanswer/`,
      HOD_DASHBOARD: `${SERVER}/auth/queries/dashboard`,
      HOD_QUERIES: `${SERVER}/auth/queries`,
      HOD_QUERY: (id) => `${SERVER}/auth/queries/${id}`,
      HOD_RESPONSE: (id) => `${SERVER}/auth/queries/${id}/messages`,
      HOD_STATUS: (id) => `${SERVER}/auth/queries/${id}/status`,
      HOD_ASSIGNMENT: (id) => `${SERVER}/auth/queries/${id}/assignment`,
      HOD_ACTIVITY: `${SERVER}/auth/hod/faculty-activity`,
      ADMIN_DASHBOARD: `${SERVER}/auth/admin/dashboard`,
      QUERY_DASHBOARD: `${SERVER}/auth/queries/dashboard`,
      ADMIN_USERS: `${SERVER}/auth/admin/users`,
      ADMIN_USER: (id) => `${SERVER}/auth/admin/users/${id}`,
      ADMIN_QUERIES: `${SERVER}/auth/admin/queries`,
      ADMIN_QUERY: (id) => `${SERVER}/auth/admin/queries/${id}`,
      ANNOUNCEMENTS: `${SERVER}/auth/announcements`,
      ANNOUNCEMENT: (id) => `${SERVER}/auth/announcements/${id}`,
      NOTIFICATIONS: `${SERVER}/auth/queries/notifications/list`,
      NOTIFICATION_COUNT: `${SERVER}/auth/queries/notifications/unread-count`,
      NOTIFICATION_READ: (id) => `${SERVER}/auth/queries/notifications/${id}/read`,
      NOTIFICATIONS_READ_ALL: `${SERVER}/auth/queries/notifications/read-all`,
      REGISTRATION_REQUESTS: `${SERVER}/auth/registration-requests`,
      REGISTRATION_PENDING_COUNT: `${SERVER}/auth/registration-requests/pending-count`,
      REGISTRATION_DECISION: (id) => `${SERVER}/auth/registration-requests/${id}/decision`,
      REGISTRATION_HISTORY: (id) => `${SERVER}/auth/registration-requests/${id}/history`,
    }
  }
}

export default new WebService()
