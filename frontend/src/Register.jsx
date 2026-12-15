import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import webService from "./services/WebService"
import logo from "./assets/assets/images/manit_logo.png"
import { useToast } from "./shared/ToastProvider"

const STORAGE_KEY = "mqd_student_verification"
const emptyForm = {
  role: "student",
  name: "",
  email: "",
  scholar_number: "",
  employee_id: "",
  department: "",
  designation: "",
  password: "",
  confirmPassword: "",
}
const roleInstructions = {
  student:
    "Verify your official MANIT student email using an OTP to activate your account.",
  faculty:
    "Your account requires approval from your department HOD or an administrator.",
  hod: "Your account requires administrator approval.",
}

function readVerification() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null")
  } catch {
    return null
  }
}

export default function Register() {
  const [constants, setConstants] = useState(null)
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    email: readVerification()?.email || "",
  }))
  const [otp, setOtp] = useState("")
  const [verification, setVerification] = useState(readVerification)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingConstants, setLoadingConstants] = useState(true)
  const [resendRemaining, setResendRemaining] = useState(0)
  const navigate = useNavigate()
  const { notify } = useToast()
  useEffect(() => {
    let mounted = true
    fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:1432"}/manitdesk/constants`,
    )
      .then((res) => res.json())
      .then((response) => {
        if (mounted && response.status) setConstants(response.data)
      })
      .catch(() => {
        if (mounted) setMessage("Unable to load departments. Please try again.")
      })
      .finally(() => {
        if (mounted) setLoadingConstants(false)
      })
    return () => {
      mounted = false
    }
  }, [])
  useEffect(() => {
    if (!verification?.resend_available_at) return undefined
    const update = () =>
      setResendRemaining(
        Math.max(
          0,
          Math.ceil((verification.resend_available_at - Date.now()) / 1000),
        ),
      )
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [verification])
  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }))
  const saveVerification = (data, email) => {
    const saved = {
      ...data,
      email,
      resend_available_at: Date.now() + (data.resend_after_seconds || 0) * 1000,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    setVerification(saved)
  }
  const clearVerification = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    setVerification(null)
    setOtp("")
  }
  const submitStudent = async () => {
    setLoading(true)
    setMessage("")
    const response = await webService.postCall(
      webService.URLS.REGISTER_REQUEST_OTP,
      form,
    )
    setLoading(false)
    if (response.status) {
      saveVerification(response.data, form.email.trim().toLowerCase())
      notify(
        `A verification code was sent to ${form.email.trim().toLowerCase()}.`,
        "success",
        7000,
      )
    } else notify(response.msg, "error", 7000)
  }
  const verifyStudent = async () => {
    setLoading(true)
    setMessage("")
    const response = await webService.postCall(
      webService.URLS.REGISTER_VERIFY_OTP,
      {
        email: verification.email,
        registration_token: verification.registration_token,
        otp,
      },
    )
    setLoading(false)
    if (response.status) {
      clearVerification()
      notify("Email verified. Redirecting to login...", "success", 7000)
      setTimeout(() => navigate("/login"), 900)
    } else notify(response.msg, "error", 7000)
  }
  const resendOtp = async () => {
    if (resendRemaining > 0) return
    setLoading(true)
    setMessage("")
    const response = await webService.postCall(
      webService.URLS.REGISTER_RESEND_OTP,
      {
        email: verification.email,
        registration_token: verification.registration_token,
      },
    )
    setLoading(false)
    if (response.status) {
      saveVerification(response.data, verification.email)
      notify("A new verification code was sent.", "success", 7000)
    } else notify(response.msg, "error", 7000)
  }
  const submitStaff = async (event) => {
    event.preventDefault()
    setMessage("")
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.")
      return
    }
    setLoading(true)
    const response = await webService.postCall(webService.URLS.REGISTER, form)
    setLoading(false)
    if (response.status) {
      notify(response.msg, "success", 7000)
      setTimeout(() => navigate("/login"), 1200)
    } else notify(response.msg, "error", 7000)
  }
  const changeRole = (role) => {
    clearVerification()
    setForm({ ...emptyForm, role })
    setMessage("")
  }
  const isStudent = form.role === "student"
  return (
    <main className="mqd-auth-page mqd-register-page">
      <section className="mqd-auth-aside">
        <Link to="/" className="mqd-auth-brand">
          <img src={logo} alt="MANIT logo" />
          <span>
            <strong>MANIT Query Desk</strong>
            <small>Academic Query and Grievance Management System</small>
          </span>
        </Link>
        <div>
          <p className="mqd-eyebrow">Create an account</p>
          <h1>Start with a clearer path to academic support.</h1>
          <p>{roleInstructions[form.role]}</p>
        </div>
        <small className="mqd-auth-institute">
          Maulana Azad National Institute of Technology, Bhopal
        </small>
      </section>
      <section className="mqd-auth-card-wrap">
        <form
          className="mqd-form-card mqd-form-card--wide"
          onSubmit={
            isStudent
              ? (event) => {
                  event.preventDefault()
                  verification ? verifyStudent() : submitStudent()
                }
              : submitStaff
          }
          noValidate
        >
          <Link className="mqd-back-link" to="/">
            &#8592; Back to home
          </Link>
          <p className="mqd-eyebrow">Registration</p>
          <h2>{verification ? "Verify your email" : "Create your account"}</h2>
          {!verification && (
            <>
              <p className="mqd-form-intro">
                Choose the account type that matches your role.{" "}
                {roleInstructions[form.role]} Administrator registration is not
                available here.
              </p>
              <div
                className="mqd-role-switch"
                role="tablist"
                aria-label="Registration role"
              >
                <button
                  type="button"
                  className={isStudent ? "is-active" : ""}
                  onClick={() => changeRole("student")}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={form.role === "faculty" ? "is-active" : ""}
                  onClick={() => changeRole("faculty")}
                >
                  Faculty
                </button>
                <button
                  type="button"
                  className={form.role === "hod" ? "is-active" : ""}
                  onClick={() => changeRole("hod")}
                >
                  HOD
                </button>
              </div>
              <div className="mqd-form-grid">
                <div className="mqd-form-field">
                  <label htmlFor="register-name">Full name</label>
                  <input
                    id="register-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="mqd-form-field">
                  <label htmlFor="register-email">
                    {isStudent
                      ? "Official MANIT Student Email"
                      : "Email Address"}
                  </label>
                  <input
                    id="register-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    autoComplete="email"
                    placeholder={
                      isStudent
                        ? "username@stu.manit.ac.in"
                        : "name@example.com"
                    }
                    required
                  />
                </div>
                {isStudent ? (
                  <div className="mqd-form-field">
                    <label htmlFor="register-scholar">Scholar number</label>
                    <input
                      id="register-scholar"
                      type="text"
                      value={form.scholar_number}
                      onChange={(e) => update("scholar_number", e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <>
                    <div className="mqd-form-field">
                      <label htmlFor="register-employee">Employee ID</label>
                      <input
                        id="register-employee"
                        type="text"
                        value={form.employee_id}
                        onChange={(e) => update("employee_id", e.target.value)}
                        required
                      />
                    </div>
                    <div className="mqd-form-field">
                      <label htmlFor="register-designation">Designation</label>
                      <input
                        id="register-designation"
                        type="text"
                        value={form.designation}
                        onChange={(e) => update("designation", e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}
                <div className="mqd-form-field">
                  <label htmlFor="register-department">Department</label>
                  <select
                    id="register-department"
                    value={form.department}
                    onChange={(e) => update("department", e.target.value)}
                    required
                    disabled={loadingConstants}
                  >
                    <option value="">Select department</option>
                    {constants?.departments?.map((department) => (
                      <option key={department} value={department}>
                        {department.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mqd-form-field">
                  <label htmlFor="register-password">Password</label>
                  <div className="mqd-password-field">
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <small className="mqd-field-hint">
                    Use at least 8 characters.
                  </small>
                </div>
                <div className="mqd-form-field">
                  <label htmlFor="register-confirm">Confirm password</label>
                  <input
                    id="register-confirm"
                    type={showPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>
              </div>
            </>
          )}
          {verification && (
            <>
              <p className="mqd-form-intro">
                Enter the six-digit code sent to{" "}
                <strong>{verification.email}</strong>. It expires in five
                minutes.
              </p>
              <div className="mqd-form-field">
                <label htmlFor="register-otp">Email verification code</label>
                <input
                  id="register-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  autoComplete="one-time-code"
                  required
                />
              </div>
            </>
          )}
          {message && (
            <p
              className={`mqd-form-message ${message.includes("verified") || message.includes("successful") ? "mqd-form-message--success" : "mqd-form-message--error"}`}
              role="alert"
            >
              {message}
            </p>
          )}
          <button
            className="mqd-button mqd-button--primary mqd-button--full"
            type="submit"
            disabled={loading || loadingConstants}
          >
            {loading
              ? "Please wait..."
              : verification
                ? "Verify email"
                : isStudent
                  ? "Send verification code"
                  : `Submit ${form.role.toUpperCase()} request`}
          </button>
          {verification && (
            <button
              className="mqd-button mqd-button--secondary mqd-button--full mqd-resend-button"
              type="button"
              onClick={resendOtp}
              disabled={loading || resendRemaining > 0}
            >
              {resendRemaining > 0
                ? `Resend code in ${resendRemaining}s`
                : "Resend code"}
            </button>
          )}
          <p className="mqd-form-footer">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </main>
  )
}
