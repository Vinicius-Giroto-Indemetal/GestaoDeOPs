import { NavLink, Route, Routes } from 'react-router-dom'
import { Container, Nav, Navbar } from 'react-bootstrap'
import FilaPage from './pages/FilaPage'
import OpsACustearPage from './pages/OpsACustearPage'

export default function App() {
  return (
    <>
      <Navbar bg="light" className="border-bottom">
        <Container>
          <Nav>
            <Nav.Link as={NavLink} to="/" end>
              OPs a custear
            </Nav.Link>
            <Nav.Link as={NavLink} to="/fila">
              Fila
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>
      <Container className="py-4">
        <Routes>
          <Route path="/" element={<OpsACustearPage />} />
          <Route path="/fila" element={<FilaPage />} />
        </Routes>
      </Container>
    </>
  )
}
