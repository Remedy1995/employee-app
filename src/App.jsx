import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { EmployeeDataProvider } from './context/EmployeeDataContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import LoginPage from './pages/LoginPage'
import ListPage from './pages/ListPage'
import DetailsPage from './pages/DetailsPage'
import PhotoResultPage from './pages/PhotoResultPage'
import BarGraphPage from './pages/BarGraphPage'
import MapPage from './pages/MapPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <EmployeeDataProvider>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/list" element={
              <ProtectedRoute><ListPage /></ProtectedRoute>
            } />
            <Route path="/details/:id" element={
              <ProtectedRoute><DetailsPage /></ProtectedRoute>
            } />
            <Route path="/photo" element={
              <ProtectedRoute><PhotoResultPage /></ProtectedRoute>
            } />
            <Route path="/chart" element={
              <ProtectedRoute><BarGraphPage /></ProtectedRoute>
            } />
            <Route path="/map" element={
              <ProtectedRoute><MapPage /></ProtectedRoute>
            } />
          </Routes>
        </EmployeeDataProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
