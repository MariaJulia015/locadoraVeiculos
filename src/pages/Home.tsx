import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import type { Cliente } from "../models/Cliente";
import type { Locacao } from "../models/Locacao";
import type { Manutencao } from "../models/Manutencao";
import type { Modelo } from "../models/Modelo";
import { calcularSituacaoVeiculo, type Veiculo } from "../models/Veiculo";
import { dataHoje, formatarData, mensagemDeErro } from "../models/formatadores";
import { clienteService } from "../service/clienteService";
import { locacaoService } from "../service/locacaoService";
import { manutencaoService } from "../service/manutencaoService";
import { modeloService } from "../service/modeloService";
import { veiculoService } from "../service/veiculoService";

// Página inicial: resumo do dia no balcão da locadora
export const Home = () => {
  const navigate = useNavigate();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([
      veiculoService.listar(),
      locacaoService.listar(),
      manutencaoService.listar(),
      clienteService.listar(),
      modeloService.listar(),
    ])
      .then(([listaVeiculos, listaLocacoes, listaManutencoes, listaClientes, listaModelos]) => {
        setVeiculos(listaVeiculos);
        setLocacoes(listaLocacoes);
        setManutencoes(listaManutencoes);
        setClientes(listaClientes);
        setModelos(listaModelos);
      })
      .catch((e: unknown) => setErro(mensagemDeErro(e)));
  }, []);

  const hoje = dataHoje();
  const situacoes = veiculos.map((veiculo) => calcularSituacaoVeiculo(veiculo.id ?? "", locacoes, manutencoes, hoje));
  const abertas = locacoes
    .filter((locacao) => locacao.status === "ABERTA")
    .sort((a, b) => a.dataDevolucaoPrevista.localeCompare(b.dataDevolucaoPrevista));

  const numeros = [
    { rotulo: "Disponíveis", valor: situacoes.filter((situacao) => situacao === "DISPONIVEL").length },
    { rotulo: "Locados", valor: situacoes.filter((situacao) => situacao === "LOCADO").length },
    { rotulo: "Em manutenção", valor: situacoes.filter((situacao) => situacao === "EM_MANUTENCAO").length },
    { rotulo: "Devolvem hoje", valor: abertas.filter((locacao) => locacao.dataDevolucaoPrevista === hoje).length },
  ];

  const nomeCliente = (clienteId: string) => clientes.find((cliente) => cliente.id === clienteId)?.nome ?? "-";
  const descricaoVeiculo = (veiculoId: string) => {
    const veiculo = veiculos.find((item) => item.id === veiculoId);
    const modelo = modelos.find((item) => item.id === veiculo?.modeloId);
    return veiculo ? `${modelo?.nome ?? ""} · ${veiculo.placa}` : "-";
  };

  return (
    <div className="container">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h3 mb-0">Hoje na Riguilida</h1>
          <span className="subtitulo-pagina">{formatarData(hoje)}</span>
        </div>
        <Button label="Nova locação" onClick={() => navigate("/locacoes/nova")} />
      </div>

      <Alert type="danger" message={erro} onClose={() => setErro("")} />

      <div className="row g-0 painel-numeros mb-4">
        {numeros.map((numero) => (
          <div className="col-6 col-md-3 p-3" key={numero.rotulo}>
            <div className="painel-numero">{numero.valor}</div>
            <div className="painel-rotulo mt-1">{numero.rotulo}</div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-baseline mb-2">
        <h2 className="h6 text-uppercase fw-bold mb-0">Locações em aberto</h2>
        <Link to="/locacoes" className="small text-reset">
          Ver todas
        </Link>
      </div>

      <div className="table-responsive">
        <table className="table align-middle bg-white">
          <thead className="table-dark">
            <tr>
              <th>Cliente</th>
              <th>Veículo</th>
              <th>Retirada</th>
              <th>Devolução prevista</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {abertas.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  Nenhuma locação em aberto.
                </td>
              </tr>
            )}
            {abertas.map((locacao) => {
              const atrasada = locacao.dataDevolucaoPrevista < hoje;
              return (
                <tr key={locacao.id}>
                  <td>{nomeCliente(locacao.clienteId)}</td>
                  <td>{descricaoVeiculo(locacao.veiculoId)}</td>
                  <td>{formatarData(locacao.dataRetirada)}</td>
                  <td>
                    {formatarData(locacao.dataDevolucaoPrevista)}
                    {atrasada && <span className="badge bg-danger ms-2">Atrasada</span>}
                    {locacao.dataDevolucaoPrevista === hoje && <span className="badge bg-warning ms-2">Hoje</span>}
                  </td>
                  <td className="text-end">
                    <Button
                      label="Abrir"
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => navigate(`/locacoes/${locacao.id}`)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
