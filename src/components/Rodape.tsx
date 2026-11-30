// Rodapé fixo de todas as páginas
export const Rodape = () => {
  return (
    <footer className="rodape-riguilida">
      <div className="container-fluid px-lg-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <span>
          <i className="bi bi-shield-check me-2" />
          Sistema seguro e atualizado
          <span className="separador">|</span>
          Riguilida Locadora de Carros © {new Date().getFullYear()}
        </span>
        <a
          className="btn btn-outline-primary btn-sm rounded-pill px-3"
          href="https://github.com/MariaJulia015/locadoraVeiculos/issues"
          target="_blank"
          rel="noreferrer"
        >
          <i className="bi bi-headset me-2" />
          Suporte Técnico
        </a>
      </div>
    </footer>
  );
};
