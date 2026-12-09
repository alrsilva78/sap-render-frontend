// App.jsx
import { useState, useEffect } from "react";

import Formulario from "./components/Formulario";
import Home from "./components/Home";
import Logo from "./components/Logo";
import PainelControle from "./components/PainelControle";
import Login from "./components/Login";
import EsqueciSenha from "./components/EsqueciSenha";
import ResetarSenha from "./components/ResetarSenha";
import Consulta from "./components/Consulta";
import ProtocoloDetalhe from "./components/ProtocoloDetalhe";
import RelatorioGeral from "./components/RelatorioGeral";
import ConsultaAvaliacao from "./components/ConsultaAvaliacao";

import { AuthProvider, useAuth } from "./components/AuthContext";

// Rotas que precisam de autenticação
const ROTAS_PROTEGIDAS = ["painel", "relatorio-geral", "consulta-avaliacao"];

function AppContent() {
  // FUNÇÃO PARA DETERMINAR A PÁGINA INICIAL BASEADA NA URL
  const getPaginaInicial = () => {
    const path = window.location.pathname;
    console.log("📍 URL atual:", path);
    
    // Mapear rotas
    if (path === "/login") return "login";
    if (path === "/formulario") return "formulario";
    if (path === "/consulta") return "consulta";
    if (path === "/esqueci-senha") return "esqueci-senha";
    if (path === "/resetar-senha") return "resetar-senha";
    if (path === "/painel") return "painel";
    if (path === "/relatorio-geral") return "relatorio-geral";
    if (path === "/consulta-avaliacao") return "consulta-avaliacao";
    
    // Se não for nenhuma rota específica
    const jaViuLogo = sessionStorage.getItem("jaViuLogo");
    if (jaViuLogo === "true") {
      return "home";
    }
    return "logo";
  };

  const [pagina, setPagina] = useState(getPaginaInicial);
  const [fade, setFade] = useState(false);
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] = useState(null);
  
  const [consultaEstado, setConsultaEstado] = useState({
    cpfConsultado: null,
    page: 1,
    order: 'desc',
    orderBy: 'dataHora',
    buscaProtocolo: ''
  });

  const [consultaAdminEstado, setConsultaAdminEstado] = useState({
    page: 1,
    order: 'desc',
    orderBy: 'dataHora',
    buscaProtocolo: '',
    tabAtual: 'todas'
  });

  const { logout, isAuthenticated, isAdmin } = useAuth();

  const params = new URLSearchParams(window.location.search);
  const resetToken = params.get("token");

  // Forçar a flag da logo
  useEffect(() => {
    if (!sessionStorage.getItem("jaViuLogo")) {
      sessionStorage.setItem("jaViuLogo", "false");
    }
  }, []);

  // VERIFICAR ACESSO A ROTAS PROTEGIDAS
  useEffect(() => {
    console.log("🔒 Verificando acesso à rota:", pagina);
    console.log("Autenticado:", isAuthenticated, "Admin:", isAdmin);
    
    // Se a rota é protegida e não está autenticado
    if (ROTAS_PROTEGIDAS.includes(pagina) && !isAuthenticated) {
      console.log("🚫 Rota protegida sem autenticação! Redirecionando para login");
      sessionStorage.setItem("jaViuLogo", "true");
      setPagina("login");
      window.history.pushState({}, "", "/login");
      return;
    }
    
    // Se é painel ou consulta-avaliacao ou relatorio-geral mas não é admin
    if ((pagina === "painel" || pagina === "relatorio-geral" || pagina === "consulta-avaliacao") && !isAdmin) {
      console.log("🚫 Área administrativa sem permissão! Redirecionando para home");
      sessionStorage.setItem("jaViuLogo", "true");
      setPagina("home");
      window.history.pushState({}, "", "/");
      return;
    }
    
    // Se está autenticado e tentou acessar login, vai para painel
    if (pagina === "login" && isAuthenticated) {
      console.log("✅ Já autenticado, redirecionando para painel");
      setPagina("painel");
      window.history.pushState({}, "", "/painel");
      return;
    }
    
    // Se chegou na logo, mas já viu antes, vai para home
    if (pagina === "logo" && sessionStorage.getItem("jaViuLogo") === "true") {
      console.log("Logo já foi mostrada, indo para home");
      setPagina("home");
      window.history.pushState({}, "", "/");
    }
  }, [pagina, isAuthenticated, isAdmin]);

  // Verificar token de reset de senha
  if (resetToken && pagina !== "resetar-senha") {
    return <ResetarSenha onBack={() => setPagina("home")} />;
  }

  const handleLogoFinish = () => {
    sessionStorage.setItem("jaViuLogo", "true");
    setFade(true);

    setTimeout(() => {
      setPagina("home");
      setFade(false);
    }, 500);
  };

  const handleLogout = () => {
    console.log("Logout chamado no App");
    logout();
    limparEstadoConsulta();
    limparEstadoAdmin();
    sessionStorage.setItem("jaViuLogo", "true");
    setPagina("home");
    window.history.pushState({}, "", "/");
  };

  const salvarEstadoConsulta = (estado) => {
    setConsultaEstado(prev => ({ ...prev, ...estado }));
  };

  const salvarEstadoAdmin = (estado) => {
    setConsultaAdminEstado(prev => ({ ...prev, ...estado }));
  };

  const limparEstadoConsulta = () => {
    setConsultaEstado({
      cpfConsultado: null,
      page: 1,
      order: 'desc',
      orderBy: 'dataHora',
      buscaProtocolo: ''
    });
  };

  const limparEstadoAdmin = () => {
    setConsultaAdminEstado({
      page: 1,
      order: 'desc',
      orderBy: 'dataHora',
      buscaProtocolo: '',
      tabAtual: 'todas'
    });
  };

  return (
    <div className={`App ${fade ? "fade-out" : "fade-in"}`}>
      {pagina === "logo" && <Logo onFinish={handleLogoFinish} />}

      {pagina === "home" && <Home onNavigate={(destino) => setPagina(destino)} />}

      {pagina === "formulario" && <Formulario onBack={() => setPagina("home")} />}

      {pagina === "consulta" && (
        <Consulta
          onBack={() => {
            limparEstadoConsulta();
            setPagina("home");
          }}
          onSelectSolicitacao={(solicitacao) => {
            setSolicitacaoSelecionada(solicitacao);
            setPagina("protocolo-detalhe");
          }}
          estadoSalvo={consultaEstado}
          onSalvarEstado={salvarEstadoConsulta}
        />
      )}

      {pagina === "protocolo-detalhe" && solicitacaoSelecionada && (
        <ProtocoloDetalhe
          protocolo={solicitacaoSelecionada}
          onBack={() => setPagina("consulta")}
        />
      )}

      {pagina === "login" && (
        <Login
          onBack={() => setPagina("home")}
          onLoginSuccess={() => setPagina("painel")}
          onForgotPassword={() => setPagina("esqueci-senha")}
        />
      )}

      {pagina === "esqueci-senha" && (
        <EsqueciSenha onBack={() => setPagina("login")} />
      )}

      {pagina === "resetar-senha" && (
        <ResetarSenha onBack={() => setPagina("login")} />
      )}

      {pagina === "painel" && (
        <PainelControle 
          onBack={() => {
            limparEstadoAdmin();
            setPagina("home");
          }}
          onLogout={handleLogout}
          onSelectSolicitacao={(solicitacao) => {
            setSolicitacaoSelecionada(solicitacao);
            setPagina("protocolo-detalhe-admin");
          }}
          onNavigateToRelatorio={() => setPagina("relatorio-geral")}
          onNavigateToAvaliacao={() => setPagina("consulta-avaliacao")}
          estadoSalvo={consultaAdminEstado}
          onSalvarEstado={salvarEstadoAdmin}
        />
      )}

      {pagina === "relatorio-geral" && (
        <RelatorioGeral onBack={() => setPagina("painel")} />
      )}

      {pagina === "consulta-avaliacao" && (
        <ConsultaAvaliacao onBack={() => setPagina("painel")} />
      )}

      {pagina === "protocolo-detalhe-admin" && solicitacaoSelecionada && (
        <ProtocoloDetalhe
          protocolo={solicitacaoSelecionada}
          onBack={() => setPagina("painel")}
        />
      )}
    </div>
  );
}

// APP PRINCIPAL
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}