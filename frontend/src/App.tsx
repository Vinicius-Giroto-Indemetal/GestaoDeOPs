import { NavLink, Route, Routes } from 'react-router-dom'
import FilaPage from './pages/FilaPage'
import OpsACustearPage from './pages/OpsACustearPage'

export default function App() {
  return (
    <>
      <header className="cabecalho">
        <div className="cabecalho__interno">
          <span className="cabecalho__marca">Lista de OPs</span>
          <nav className="cabecalho__nav" aria-label="Principal">
            <NavLink className="cabecalho__link" to="/" end>
              OPs
            </NavLink>
            <NavLink className="cabecalho__link" to="/fila">
              Fila
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="pagina">
        <Routes>
          <Route path="/" element={<OpsACustearPage />} />
          <Route path="/fila" element={<FilaPage />} />
        </Routes>
      </main>
    </>
  )
}
