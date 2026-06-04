import Footer from '../components/ui/Footer'
import Navbar from '../components/ui/Navbar'
import { useAuth } from '../context/AuthContext.jsx'

export default function BaseLayout({ children }) {
  const { user, token, logout } = useAuth()

  return (
    <div className="app-shell">
      <Navbar user={user} signedIn={Boolean(token)} onLogout={logout} />
      <main className="min-h-[calc(100vh-88px)]">{children}</main>
      <Footer />
    </div>
  )
}
