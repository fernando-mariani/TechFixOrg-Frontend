import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../components/PortalUI';
import { useGerente } from '../../context/useGerente';
import type { TecnicoDisponivel } from '../../context/useGerente';
import type { Pedido } from '../../types/PedidoTypes';
import { categorias } from '../Pedidos/categorias';
import { FilaPedidos } from '../Pedidos/FilaPedidos';
import './Gerente.css';

type ListaTecnicos = {
  tecnicos: TecnicoDisponivel[] | null;
  erroLista: boolean;
  tentarNovamente: () => void;
};

type SelecaoPedido = {
  acao: 'atribuir' | 'finalizar';
  chave: number;
  pedido: Pedido;
  atualizar: () => void;
};

function Atribuicao({ pedido, fechar, concluir, tecnicos, erroLista, tentarNovamente }: ListaTecnicos & {
  pedido: Pedido;
  fechar: () => void;
  concluir: () => void;
}) {
  const { atribuirPedido } = useGerente();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [tecnicoId, setTecnicoId] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const tecnicoSelecionado = tecnicos?.find((tecnico) => tecnico.id === tecnicoId);

  useEffect(() => {
    const elemento = dialogo.current;
    elemento?.showModal();
    return () => { elemento?.close(); };
  }, []);

  async function cancelar() {
    const elemento = dialogo.current;
    if (!elemento?.open || salvando) return;
    elemento.close();
    await Promise.allSettled(elemento.getAnimations().map((animacao) => animacao.finished));
    fechar();
  }

  async function confirmar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (salvando || !tecnicoSelecionado) return;
    const valor = new FormData(evento.currentTarget).get('preco');
    const preco = Number(valor);
    if (typeof valor !== 'string' || !valor.trim() || !Number.isFinite(preco) || preco < 0) {
      setErro('Informe um preço válido.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await atribuirPedido(pedido.id, tecnicoSelecionado.id, preco);
      concluir();
    } catch (falha) {
      setErro(falha instanceof Error && falha.name !== 'TypeError' && falha.message
        ? falha.message : 'Não foi possível atribuir o pedido. Tente novamente.');
      setSalvando(false);
    }
  }

  return (
    <dialog className="gerente-dialogo" ref={dialogo} aria-labelledby="atribuicao-titulo" onCancel={(evento) => {
      evento.preventDefault();
      void cancelar();
    }}>
      <h2 id="atribuicao-titulo">Atribuir pedido</h2>
      <p>{pedido.titulo}</p>
      <form onSubmit={confirmar}>
        {!tecnicos && !erroLista && <p role="status">Carregando técnicos disponíveis…</p>}
        {erroLista && <div>
          <p role="alert">Não foi possível carregar os técnicos.</p>
          <button className="home-clear" type="button" onClick={tentarNovamente}>Tentar novamente</button>
        </div>}
        {tecnicos?.length === 0 && <p role="status">Nenhum técnico disponível.</p>}
        {!!tecnicos?.length && (
          <details className="gerente-seletor">
            <summary><span>{tecnicoSelecionado?.nome ?? 'Selecione um técnico'}</span><Icon name="chevron" /></summary>
            <fieldset disabled={salvando}>
              <legend>Técnicos disponíveis</legend>
              {tecnicos.map((tecnico) => (
                <label key={tecnico.id} className="gerente-opcao">
                  <input type="radio" name="tecnico" value={tecnico.id} checked={tecnico.id === tecnicoId} onChange={() => setTecnicoId(tecnico.id)} />
                  <span>
                    <strong>{tecnico.nome}</strong>
                    <small>{tecnico.categorias.map((categoria) => categorias[categoria] ?? categoria).join(' · ') || 'Sem categorias'}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          </details>
        )}
        <div className="home-filter">
          <label htmlFor="atribuicao-preco">Preço (R$)</label>
          <input id="atribuicao-preco" name="preco" type="number" inputMode="decimal" min="0" step="0.01" defaultValue={pedido.preco ?? ''} disabled={salvando} required />
        </div>
        {erro && <p className="inline-feedback" role="alert">{erro}</p>}
        <div className="gerente-acoes">
          <button className="home-clear" type="button" disabled={salvando} onClick={cancelar}>Cancelar</button>
          <button className="home-clear ui-primary" type="submit" disabled={salvando || !tecnicoSelecionado}>{salvando ? 'Atribuindo…' : 'Confirmar atribuição'}</button>
        </div>
      </form>
    </dialog>
  );
}

function Finalizacao({ pedido, fechar, concluir }: {
  pedido: Pedido;
  fechar: () => void;
  concluir: () => void;
}) {
  const { finalizarPedido } = useGerente();
  const dialogo = useRef<HTMLDialogElement>(null);
  const requisicaoEmAndamento = useRef(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const elemento = dialogo.current;
    elemento?.showModal();
    return () => { elemento?.close(); };
  }, []);

  async function cancelar() {
    const elemento = dialogo.current;
    if (!elemento?.open || requisicaoEmAndamento.current) return;
    elemento.close();
    await Promise.allSettled(elemento.getAnimations().map((animacao) => animacao.finished));
    fechar();
  }

  async function confirmar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!dialogo.current?.open || requisicaoEmAndamento.current) return;
    requisicaoEmAndamento.current = true;
    setSalvando(true);
    setErro('');

    try {
      await finalizarPedido(pedido.id);
    } catch (falha) {
      const elemento = dialogo.current;
      if (!elemento) return;
      if (!elemento.open) elemento.showModal();
      setErro(falha instanceof Error && falha.name !== 'TypeError' && falha.message
        ? falha.message : 'Não foi possível finalizar o pedido. Tente novamente.');
      requisicaoEmAndamento.current = false;
      setSalvando(false);
      return;
    }

    if (!dialogo.current) return;
    dialogo.current.close();
    concluir();
  }

  return (
    <dialog className="gerente-dialogo" ref={dialogo} closedby={salvando ? 'none' : 'closerequest'} aria-labelledby="finalizacao-titulo"
      aria-describedby="finalizacao-descricao" onCancel={(evento) => {
        evento.preventDefault();
        void cancelar();
      }}>
      <h2 id="finalizacao-titulo">Finalizar pedido?</h2>
      <p id="finalizacao-descricao">
        O pedido <strong>{pedido.titulo}</strong> será marcado como pronto e o cliente será avisado por e-mail.
        {' '}<strong>Esta ação não pode ser desfeita.</strong>
      </p>
      <form onSubmit={confirmar}>
        {erro && <p className="inline-feedback" role="alert">{erro}</p>}
        <div className="gerente-acoes">
          <button className="home-clear" type="button" disabled={salvando} onClick={cancelar}>Cancelar</button>
          <button className="home-clear ui-primary" type="submit" disabled={salvando}>
            {salvando ? 'Finalizando…' : 'Confirmar finalização'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function ReenviarEmail({ pedido }: { pedido: Pedido }) {
  const { reenviarEmail } = useGerente();
  const [enviando, setEnviando] = useState(false);
  const [feedback, setFeedback] = useState<{ texto: string; erro: boolean } | null>(null);

  async function reenviar() {
    if (enviando) return;
    setEnviando(true);
    setFeedback(null);
    try {
      await reenviarEmail(pedido.id);
      setFeedback({ texto: 'E-mail reenviado.', erro: false });
    } catch (falha) {
      setFeedback({
        texto: falha instanceof Error && falha.name !== 'TypeError' && falha.message
          ? falha.message : 'Não foi possível reenviar o e-mail. Tente novamente.',
        erro: true,
      });
    } finally {
      setEnviando(false);
    }
  }

  return <div className="gerente-reenvio">
    <button className="home-clear" type="button" disabled={enviando} onClick={reenviar}
      aria-label={enviando ? undefined : `Reenviar email do pedido ${pedido.titulo}`}>
      {enviando ? 'Enviando…' : 'Reenviar email'}
    </button>
    {feedback && <small className="inline-feedback" role={feedback.erro ? 'alert' : 'status'}>{feedback.texto}</small>}
  </div>;
}

export default function Gerente() {
  const { nome, listarPedidos, listarTecnicos } = useGerente();
  const abertura = useRef(0);
  const [selecao, setSelecao] = useState<SelecaoPedido | null>(null);
  const [mensagem, setMensagem] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [tecnicos, setTecnicos] = useState<TecnicoDisponivel[] | null>(null);
  const [erroLista, setErroLista] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    listarTecnicos(controller.signal).then(
      (lista) => { if (!controller.signal.aborted) setTecnicos(lista); },
      () => { if (!controller.signal.aborted) setErroLista(true); },
    );
    return () => controller.abort();
  }, [listarTecnicos, tentativa]);

  function tentarNovamente() {
    setErroLista(false);
    setTentativa((atual) => atual + 1);
  }

  function selecionar(acao: SelecaoPedido['acao'], pedido: Pedido, atualizar: () => void) {
    setMensagem('');
    setSelecao({ acao, chave: ++abertura.current, pedido, atualizar });
  }

  function fecharSelecao() {
    setSelecao((atual) => atual === selecao ? null : atual);
  }

  function concluir(acaoRealizada: 'atribuído' | 'finalizado') {
    if (!selecao) return;
    setMensagem(`O pedido “${selecao.pedido.titulo}” foi ${acaoRealizada}.`);
    fecharSelecao();
    selecao.atualizar();
  }

  return <>
    <FilaPedidos gerente nome={nome} listarPedidos={listarPedidos}
      estadoPerfil={<p className="inline-feedback" role="status">{mensagem}</p>}
      filtroTecnico={<div className="home-filter">
        <label htmlFor="order-technician">Técnico</label>
        <select id="order-technician" name="tecnicoId" disabled={!tecnicos?.length}>
          <option value="">Todos os técnicos</option>
          {tecnicos?.map((tecnico) => (
            <option key={tecnico.id} value={tecnico.id}>{tecnico.nome} ({tecnico.email})</option>
          ))}
        </select>
        {!tecnicos && !erroLista && <small role="status">Carregando técnicos…</small>}
        {tecnicos?.length === 0 && <small>Nenhum técnico encontrado.</small>}
        {erroLista && <div>
          <p role="alert">Não foi possível carregar os técnicos.</p>
          <button className="home-clear" type="button" onClick={tentarNovamente}>Tentar novamente</button>
        </div>}
      </div>}
      acaoPedido={(pedido, atualizar) => {
        if (pedido.status === 'AGUARDANDO_CONFIRMACAO') return <ReenviarEmail pedido={pedido} />;
        if (pedido.status === 'PENDENTE') {
          return <button className="home-clear gerente-finalizar ui-primary" type="button" aria-label={`Finalizar pedido ${pedido.titulo}`}
            onClick={() => selecionar('finalizar', pedido, atualizar)}>Finalizar pedido</button>;
        }
        if (pedido.status !== 'AGUARDANDO_VERIFICACAO') return null;
        return <button className="home-clear gerente-atribuir ui-primary" type="button" aria-label={`Atribuir pedido ${pedido.titulo}`}
          onClick={() => selecionar('atribuir', pedido, atualizar)}>Atribuir pedido</button>;
      }}
    />
    {selecao?.acao === 'atribuir' && <Atribuicao key={selecao.chave} pedido={selecao.pedido} tecnicos={tecnicos} erroLista={erroLista}
      tentarNovamente={tentarNovamente} fechar={fecharSelecao} concluir={() => concluir('atribuído')} />}
    {selecao?.acao === 'finalizar' && <Finalizacao key={selecao.chave} pedido={selecao.pedido}
      fechar={fecharSelecao} concluir={() => {
        document.getElementById('orders-title')?.focus({ preventScroll: true });
        concluir('finalizado');
      }} />}
  </>;
}
