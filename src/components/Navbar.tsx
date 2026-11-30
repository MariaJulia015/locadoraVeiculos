import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Início", icone: "bi-house-door-fill" },
  { to: "/locacoes", label: "Locações", icone: "bi-calendar-check" },
  { to: "/veiculos", label: "Veículos", icone: "bi-car-front-fill" },
  { to: "/clientes", label: "Clientes", icone: "bi-people-fill" },
  { to: "/manutencoes", label: "Manutenções", icone: "bi-wrench" },
  { to: "/modelos", label: "Modelos", icone: "bi-tag-fill" },
  { to: "/marcas", label: "Marcas", icone: "bi-star-fill" },
  { to: "/categorias", label: "Categorias", icone: "bi-grid-fill" },
];

export const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-xl navbar-dark navbar-riguilida">
      <div className="container-fluid px-lg-4">
        <Link className="navbar-brand py-0" to="/">
          <img src="/logo-riguilida-transparente.png" alt="Riguilida - Locadora de Carros" />
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipal"
          aria-controls="menuPrincipal"
          aria-expanded="false"
          aria-label="Abrir menu"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="menuPrincipal">
          <ul className="navbar-nav mx-auto gap-xl-1">
            {links.map((link) => (
              <li className="nav-item" key={link.to}>
                <NavLink className="nav-link" to={link.to} end={link.to === "/"}>
                  <i className={`bi ${link.icone} me-1`} />
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="usuario-riguilida">
            <i className="bi bi-person-circle" />
            <div>
              <strong>Olá, Maria Júlia</strong>
              <small>Bem-vinda ao painel da Riguilida</small>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
