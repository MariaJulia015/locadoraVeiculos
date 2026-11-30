import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../components/Alert";
import type { Cliente } from "../models/Cliente";
import { statusLocacaoLabel, type Locacao, type StatusLocacao } from "../models/Locacao";
import type { Manutencao } from "../models/Manutencao";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";
import { calcularSituacaoVeiculo, type Veiculo } from "../models/Veiculo";
import { dataHoje, formatarData, mensagemDeErro } from "../models/formatadores";
import { clienteService } from "../service/clienteService";
import { locacaoService } from "../service/locacaoService";
import { manutencaoService } from "../service/manutencaoService";
import { marcaService } from "../service/marcaService";
import { modeloService } from "../service/modeloService";
import { veiculoService } from "../service/veiculoService";

const classeStatus: Record<StatusLocacao, string> = {
  ABERTA: "status-ativa",
  FINALIZADA: "status-finalizada",
  CANCELADA: "status-cancelada",
};

// "27/11/2026" -> "27/11"
const diaMes = (data?: string) => formatarData(data).slice(0, 5);

// Painel inicial da locadora (uso interno do dono e dos funcionários)
export const Home = () => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([
      veiculoService.listar(),
      modeloService.listar(),
      marcaService.listar(),
      locacaoService.listar(),
      manutencaoService.listar(),
      clienteService.listar(),
    ])
      .then(([listaVeiculos, listaModelos, listaMarcas, listaLocacoes, listaManutencoes, listaClientes]) => {
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
        setClientes(listaClientes);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, []);

  const hoje = dataHoje();
  const situacao = (veiculo: Veiculo) => calcularSituacaoVeiculo(veiculo.id ?? "", locacoes, manutencoes, hoje);
  const modeloDo = (veiculoId: string) => modelos.find((modelo) => modelo.id === veiculos.find((v) => v.id === veiculoId)?.modeloId);
  const nomeVeiculo = (veiculoId: string) => {
    const modelo = modeloDo(veiculoId);
    const marca = marcas.find((item) => item.id === modelo?.marcaId);
    return modelo ? `${marca?.nome ?? ""} ${modelo.nome}`.trim() : "-";
  };
  const nomeCliente = (clienteId: string) => clientes.find((cliente) => cliente.id === clienteId)?.nome ?? "-";

  const indicadores = [
    {
      icone: "bi-car-front-fill",
      valor: veiculos.filter((veiculo) => situacao(veiculo) === "DISPONIVEL").length,
      rotulo: "Veículos Disponíveis",
      to: "/veiculos",
    },
    {
      icone: "bi-calendar-check",
      valor: locacoes.filter((locacao) => locacao.status === "ABERTA").length,
      rotulo: "Locações Ativas",
      to: "/locacoes",
    },
    {
      icone: "bi-wrench",
      valor: veiculos.filter((veiculo) => situacao(veiculo) === "EM_MANUTENCAO").length,
      rotulo: "Em Manutenção",
      to: "/manutencoes",
    },
    { icone: "bi-people-fill", valor: clientes.length, rotulo: "Clientes Cadastrados", to: "/clientes" },
  ];

  const locacoesRecentes = [...locacoes].sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada)).slice(0, 5);

  // Manutenções: primeiro as próximas (de hoje em diante), depois as mais recentes
  const proximas = manutencoes.filter((item) => item.data >= hoje).sort((a, b) => a.data.localeCompare(b.data));
  const anteriores = manutencoes.filter((item) => item.data < hoje).sort((a, b) => b.data.localeCompare(a.data));
  const manutencoesExibidas = [...proximas, ...anteriores].slice(0, 5);

  return (
    <div className="painel-escuro">
      <section className="banner-riguilida">
        {/* Foto do carro com o pôr do sol, à direita; o lado esquerdo fica escuro para o texto */}
        <img className="banner-foto" src="/carro-banner.jpg" alt="" />

        <div className="container-fluid px-lg-4 position-relative">
          <div className="row align-items-center">
            <div className="col-lg-6 banner-texto">
              <img src="/logo-riguilida-transparente.png" alt="Riguilida - Locadora de Carros" className="banner-logo" />
              <p className="banner-slogan mb-0">
                Você escolhe o destino.
                <br />A gente coloca você <span className="na-estrada">na estrada.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-fluid px-lg-4 pb-2">
        <Alert type="danger" message={erro} onClose={() => setErro("")} />

        <div className="row g-3 mb-4">
          {indicadores.map((item) => (
            <div className="col-6 col-lg-3" key={item.rotulo}>
              <Link to={item.to} className="indicador-riguilida">
                <i className={`bi ${item.icone}`} />
                <div>
                  <span className="indicador-valor">{item.valor}</span>
                  <span className="indicador-rotulo">{item.rotulo}</span>
                </div>
                <svg className="indicador-onda" viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 60 C 40 50, 70 20, 160 0 L160 60 Z" fill="#e80052" opacity="0.35" />
                  <path d="M40 60 C 80 48, 110 30, 160 18 L160 60 Z" fill="#e80052" opacity="0.6" />
                </svg>
              </Link>
            </div>
          ))}
        </div>

        <div className="row g-3">
          <div className="col-lg-7">
            <div className="quadro-riguilida">
              <div className="quadro-cabecalho">
                <h2>
                  <i className="bi bi-calendar-week" />
                  Locações Recentes
                </h2>
                <Link to="/locacoes">
                  Ver todas <i className="bi bi-arrow-right" />
                </Link>
              </div>
              <div className="table-responsive">
                <table className="tabela-escura">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Veículo</th>
                      <th>Período</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {locacoesRecentes.length === 0 && (
                      <tr>
                        <td colSpan={4} className="vazio">
                          Nenhuma locação registrada.
                        </td>
                      </tr>
                    )}
                    {locacoesRecentes.map((locacao) => (
                      <tr key={locacao.id}>
                        <td>
                          <Link to={`/locacoes/${locacao.id}`}>{nomeCliente(locacao.clienteId)}</Link>
                        </td>
                        <td>{nomeVeiculo(locacao.veiculoId)}</td>
                        <td>
                          {diaMes(locacao.dataRetirada)} – {diaMes(locacao.dataDevolucaoReal ?? locacao.dataDevolucaoPrevista)}
                        </td>
                        <td>
                          <span className={`status-pilula ${classeStatus[locacao.status]}`}>
                            {locacao.status === "ABERTA" ? "Ativa" : statusLocacaoLabel[locacao.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="quadro-riguilida">
              <div className="quadro-cabecalho">
                <h2>
                  <i className="bi bi-wrench" />
                  Manutenções
                </h2>
                <Link to="/manutencoes">
                  Ver todas <i className="bi bi-arrow-right" />
                </Link>
              </div>
              <div className="table-responsive">
                <table className="tabela-escura">
                  <thead>
                    <tr>
                      <th>Veículo</th>
                      <th>Motivo</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {manutencoesExibidas.length === 0 && (
                      <tr>
                        <td colSpan={3} className="vazio">
                          Nenhuma manutenção registrada.
                        </td>
                      </tr>
                    )}
                    {manutencoesExibidas.map((manutencao) => (
                      <tr key={manutencao.id}>
                        <td>{modeloDo(manutencao.veiculoId)?.nome ?? "-"}</td>
                        <td>{manutencao.descricao}</td>
                        <td>{formatarData(manutencao.data)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
