import { Route, Routes } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import OpsACustearPage from './pages/OpsACustearPage'

export default function App() {
  return (
    <Container className="py-4">
      <Routes>
        <Route path="/" element={<OpsACustearPage />} />
      </Routes>
    </Container>
  )
}
