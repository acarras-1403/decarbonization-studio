import { Navigate, Route, Routes } from 'react-router-dom'
import Shell from './components/Shell.jsx'
import Overview from './pages/Overview.jsx'
import Inventory from './pages/Inventory.jsx'
import Levers from './pages/Levers.jsx'
import Prioritisation from './pages/Prioritisation.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Implementation from './pages/Implementation.jsx'
import Training from './pages/Training.jsx'
import MethodSensitivity from './pages/MethodSensitivity.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/levers" element={<Levers />} />
        <Route path="/prioritisation" element={<Prioritisation />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/implementation" element={<Implementation />} />
        <Route path="/training" element={<Training />} />
        <Route path="/method-sensitivity" element={<MethodSensitivity />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Shell>
  )
}
