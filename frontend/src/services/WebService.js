const SERVER = import.meta.env.VITE_API_URL || "http://localhost:1432";

class WebService {
  postCall = async (url, data) => {
    return this.request(url, {
      method: 'POST', headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
  }

  postCallWithToken = async (url, data, token) => {
    return this.request(url, {
      method: 'POST', headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
  }

  getCallWithToken = async (url, token) => {
    return this.request(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
    });
  }

  request = async (url, options = {}) => {
    try {
      const res = await fetch(url, options);
      const response = await res.json();
      if (!res.ok) return { status: false, msg: response.msg || 'Request failed', data: null, error: null };
      return response;
    } catch (error) {
      console.error(error);
      return { status: false, msg: 'Unable to reach the server.', data: null, error: null };
    }
  }

  constructor() {
    this.URLS = {
      REGISTER: `${SERVER}/acrodesk/register`,
      LOGIN: `${SERVER}/acrodesk/login`,
      ASK_QUERY: `${SERVER}/auth/student/askquery`,
      STUD_QUERIES: `${SERVER}/auth/student/myqueries`,
      ALL_QUERIES: `${SERVER}/auth/faculty/queries`,
      SEND_ANSWER: `${SERVER}/auth/faculty/sendanswer/`,
    }
  }
}

export default new WebService();
