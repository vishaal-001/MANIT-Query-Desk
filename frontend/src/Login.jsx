import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { addUserData } from "./reduxconfig/UserSlice"
import webService from "./services/WebService"
import logo from "./assets/assets/images/manit_logo.png"
import { useToast } from "./shared/ToastProvider"

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { notify } = useToast()
  const submit = async (event) => {
    event.preventDefault()
    setMessage("")
    setLoading(true)
    const response = await webService.postCall(webService.URLS.LOGIN, form)
    setLoading(false)
    if (response.status) {
      dispatch(addUserData(response.data))
      navigate(`/${response.data.role}/home`)
      return
    }
    notify(
      response.msg ||
        "Unable to sign in. Check your credentials and try again.",
      "error",
      7000,
    )
  }
  return (
    <main className="mqd-auth-page">
      <section className="mqd-auth-aside">
        <Link to="/" className="mqd-auth-brand">
          <img src={logo} alt="MANIT logo" />
          <span>
            <strong>MANIT Query Desk</strong>
            <small>Academic Query and Grievance Management System</small>
          </span>
        </Link>
        <div>
          <p className="mqd-eyebrow">Welcome back</p>
          <h1>Stay connected to every academic query.</h1>
          <p>
            Sign in to view your conversations, announcements, and query
            progress.
          </p>
        </div>
        <small className="mqd-auth-institute">
          Maulana Azad National Institute of Technology, Bhopal
        </small>
      </section>
      <section className="mqd-auth-card-wrap">
        <form className="mqd-form-card" onSubmit={submit} noValidate>
          <Link className="mqd-back-link" to="/">
            &#8592; Back to home
          </Link>
          <p className="mqd-eyebrow">Portal access</p>
          <h2>Sign in to your account</h2>
          <p className="mqd-form-intro">
            Use the email address and password registered for your account.
          </p>
          <div className="mqd-form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
              required
            />
          </div>
          <div className="mqd-form-field">
            <label htmlFor="login-password">Password</label>
            <div className="mqd-password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {message && (
            <p
              className="mqd-form-message mqd-form-message--error"
              role="alert"
            >
              {message}
            </p>
          )}
          <button
            className="mqd-button mqd-button--primary mqd-button--full"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
          <p className="mqd-form-footer">
            <Link to="/reset-password">Reset password with email OTP</Link>
          </p>
          <p className="mqd-form-footer">
            Need an account?{" "}
            <Link to="/register">
              Create one as a Student, Faculty member, or HOD
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}
