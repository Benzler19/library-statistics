import React, { useState,createContext  } from "react"
import { Header, Sidebar, Content } from "./"
import { AuthConsumer } from "../role-access/authContext"
const Login = React.lazy(() => import("../components/Login/Login"))
function Layout(props) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSidebarToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  return (
    <AuthConsumer>
      {({ authenticated, user, permissions, _handleLogout }) =>
        authenticated ? (
          <div className="relative">
            <Sidebar
              mobileOpen={mobileOpen}
              handleSidebarToggle={handleSidebarToggle}
              USER={user}
              PERMISSIONS={permissions}
              handleLogout={_handleLogout}
              sx={{
                backgroundColor: "#1231",
              }}
            />
            <Header handleSidebarToggle={handleSidebarToggle} USER={user} PERMISSIONS={permissions} handleLogout={_handleLogout} />
            <Content USER={user} PERMISSIONS={permissions} handleLogout={_handleLogout} />
          </div>
        ) : (
          <Login />
        )
      }
    </AuthConsumer>
  )
}
export default Layout
