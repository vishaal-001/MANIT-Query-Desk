import Menu from "./Menu"
import Home from "./Home"
import About from "./About"
import Contact from "./Contact"
import Register from "./Register"
import Login from "./Login"
import PasswordReset from "./PasswordReset"
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { useEffect } from "react"
import StudentHome from "./student/StudentHome"
import FacultyHome from "./faculty/FacultyHome"
import HodHome from "./hod/HodHome"
import AdminHome from "./admin/AdminHome"
import { useSelector } from "react-redux"
import StudentQueries from "./student/StudentQueries"
import StudentMsg from "./student/StudentMsg"
import FacultyQueries from "./faculty/FacultyQueries"
import FacultyMsg from "./faculty/FacultyMsg"
import HodQueries from "./hod/HodQueries"
import AdminUsers from "./admin/AdminUsers"
import AdminQueries from "./admin/AdminQueries"
import AnnouncementBoard from "./shared/AnnouncementBoard"
import RegistrationRequests from "./shared/RegistrationRequests"

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Menu>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<PasswordReset />} />

          <Route
            path="/student"
            element={<RoleCheckRoute checkrole="student" />}
          >
            <Route path="home" element={<StudentHome />} />
            <Route path="queries" element={<StudentQueries />} />
            <Route path="msg" element={<AnnouncementBoard />} />
          </Route>
          <Route
            path="/faculty"
            element={<RoleCheckRoute checkrole="faculty" />}
          >
            <Route path="home" element={<FacultyHome />} />
            <Route path="queries" element={<FacultyQueries />} />
            <Route path="msg" element={<AnnouncementBoard />} />
          </Route>
          <Route path="/hod" element={<RoleCheckRoute checkrole="hod" />}>
            <Route path="home" element={<HodHome />} />
            <Route path="queries" element={<HodQueries />} />
            <Route
              path="registration-requests"
              element={<RegistrationRequests />}
            />
            <Route path="msg" element={<AnnouncementBoard />} />
          </Route>
          <Route path="/admin" element={<RoleCheckRoute checkrole="admin" />}>
            <Route path="home" element={<AdminHome />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="queries" element={<AdminQueries />} />
            <Route
              path="registration-requests"
              element={<RegistrationRequests />}
            />
            <Route path="msg" element={<AnnouncementBoard />} />
          </Route>
        </Routes>
      </Menu>
    </>
  )
}

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
  }, [location.pathname])
  return null
}

function RoleCheckRoute({ checkrole }) {
  const user = useSelector((store) => store.userinfo.value)
  if (user.islogin) {
    if (user.role == checkrole) return <Outlet />
    else return <Navigate to={`/${user.role}/home`} />
  } else return <Navigate to="/login" replace />
}
