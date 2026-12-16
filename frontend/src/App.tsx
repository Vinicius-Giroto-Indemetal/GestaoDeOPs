import { Route, Routes } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <Container className="py-4">
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Container>
  )
}
