// src/components/ConsultaAdmin.jsx - VERSÃO ESTILIZADA COM PADRÃO LOGIN
import React, { useState, useCallback, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
  Chip,
  ThemeProvider,
  createTheme,
  Card,
  CardContent,
  Pagination,
  Tabs,
  Tab,
  Badge,
  useMediaQuery,
  alpha,
} from "@mui/material";

import {
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  FolderOpen as FolderOpenIcon,
  Dashboard as DashboardIcon,
} from "@mui/icons-material";

const theme = createTheme({
  palette: {
    primary: { main: "#1976D2", light: "#42A5F5", dark: "#1565C0" },
    secondary: { main: "#00A859", light: "#4CD98C", dark: "#008040" },
    background: { default: "#F5F7FA", paper: "#FFFFFF" },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, color: "#0D47A1" },
    h5: { fontWeight: 600, color: "#1A2C3E" },
    body1: { color: "#4A5568" },
  },
  shape: { borderRadius: 12 },
});

const getApiUrl = () => {
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://${window.location.hostname}`;  // URL dinâmica
  }
  return 'http://localhost:8080';
};

const API_BASE_URL = getApiUrl();

const tiposOrdenados = [
  { id: "todas", label: "📋 Todas", icon: "📋" },
  { id: "saneamento", label: "🚰 Saneamento", icon: "🚰" },
  { id: "coleta_lixo", label: "🗑️ Coleta de lixo", icon: "🗑️" },
  { id: "iluminacao", label: "💡 Iluminação pública", icon: "💡" },
  { id: "poda", label: "🌳 Poda de árvore", icon: "🌳" },
  { id: "tapa_buraco", label: "🕳️ Tapa buraco", icon: "🕳️" },
  { id: "asfalto", label: "🛣️ Asfalto", icon: "🛣️" },
];

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
}

function getComparator(order, orderBy) {
  return order === 'desc' ? (a, b) => descendingComparator(a, b, orderBy) : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}

const STORAGE_KEYS = {
  PAGE: 'admin_consulta_page',
  ORDER: 'admin_consulta_order',
  ORDER_BY: 'admin_consulta_orderBy',
  BUSCA: 'admin_consulta_busca',
  TAB: 'admin_consulta_tab'
};

function ConsultaAdmin({ onBack, onSelectSolicitacao }) {
  const [todasSolicitacoes, setTodasSolicitacoes] = useState([]);
  const [solicitacoesFiltradas, setSolicitacoesFiltradas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [buscaProtocolo, setBuscaProtocolo] = useState(() => {
    return sessionStorage.getItem(STORAGE_KEYS.BUSCA) || "";
  });
  const [tabAtual, setTabAtual] = useState(() => {
    return sessionStorage.getItem(STORAGE_KEYS.TAB) || "todas";
  });
  const [order, setOrder] = useState(() => {
    return sessionStorage.getItem(STORAGE_KEYS.ORDER) || 'desc';
  });
  const [orderBy, setOrderBy] = useState(() => {
    return sessionStorage.getItem(STORAGE_KEYS.ORDER_BY) || 'dataHora';
  });
  const [page, setPage] = useState(() => {
    const saved = sessionStorage.getItem(STORAGE_KEYS.PAGE);
    return saved ? parseInt(saved) : 1;
  });
  const rowsPerPage = 10;
  
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.PAGE, page.toString());
    sessionStorage.setItem(STORAGE_KEYS.ORDER, order);
    sessionStorage.setItem(STORAGE_KEYS.ORDER_BY, orderBy);
    sessionStorage.setItem(STORAGE_KEYS.BUSCA, buscaProtocolo);
    sessionStorage.setItem(STORAGE_KEYS.TAB, tabAtual);
  }, [page, order, orderBy, buscaProtocolo, tabAtual]);

  const limparStorage = () => {
    sessionStorage.removeItem(STORAGE_KEYS.PAGE);
    sessionStorage.removeItem(STORAGE_KEYS.ORDER);
    sessionStorage.removeItem(STORAGE_KEYS.ORDER_BY);
    sessionStorage.removeItem(STORAGE_KEYS.BUSCA);
    sessionStorage.removeItem(STORAGE_KEYS.TAB);
  };

  const getValidToken = () => {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      console.error("Token de autenticação não encontrado!");
      return null;
    }
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiracao = payload.exp * 1000;
      
      if (Date.now() >= expiracao) {
        console.error("Token expirado!");
        localStorage.removeItem('auth_token');
        localStorage.removeItem('admin_cpf');
        window.location.href = '/';
        return null;
      }
    } catch (e) {
      console.error("Erro ao verificar token:", e);
    }
    
    return token;
  };

  const carregarTodasSolicitacoes = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = getValidToken();
      
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        console.error("Sem token de autenticação");
        setError("Sessão expirada. Faça login novamente.");
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/home/solicitacoes/admin/solicitacoes/todas`, {
        method: 'GET',
        headers: headers,
      });
      
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('admin_cpf');
        setError("Sessão expirada. Redirecionando para login...");
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
        return;
      }
      
      if (response.status === 403) {
        throw new Error("Acesso negado. Você não tem permissão de administrador.");
      }
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setTodasSolicitacoes(data);
      setSolicitacoesFiltradas(data);
      
      if (data.length === 0) {
        setError("Nenhuma solicitação encontrada");
      }
      
    } catch (err) {
      console.error("Erro ao carregar solicitações:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarTodasSolicitacoes();
  }, [carregarTodasSolicitacoes]);

  useEffect(() => {
    if (tabAtual === "todas") {
      setSolicitacoesFiltradas(todasSolicitacoes);
    } else {
      const filtradas = todasSolicitacoes.filter(
        s => s.tipo === tabAtual
      );
      setSolicitacoesFiltradas(filtradas);
    }
  }, [tabAtual, todasSolicitacoes]);

  const handleBuscarProtocolo = () => {
    if (!buscaProtocolo.trim()) {
      if (tabAtual === "todas") {
        setSolicitacoesFiltradas(todasSolicitacoes);
      } else {
        const filtradas = todasSolicitacoes.filter(s => s.tipo === tabAtual);
        setSolicitacoesFiltradas(filtradas);
      }
      return;
    }
    
    const baseList = tabAtual === "todas" 
      ? todasSolicitacoes 
      : todasSolicitacoes.filter(s => s.tipo === tabAtual);
    
    const filtradasPorProtocolo = baseList.filter(s =>
      s.protocolo.toLowerCase().includes(buscaProtocolo.toLowerCase())
    );
    setSolicitacoesFiltradas(filtradasPorProtocolo);
    setPage(1);
    if (filtradasPorProtocolo.length === 0) {
      setError("Nenhum protocolo encontrado com este número");
    } else {
      setError(null);
    }
  };

  const handleLimparBusca = () => {
    setBuscaProtocolo("");
    if (tabAtual === "todas") {
      setSolicitacoesFiltradas(todasSolicitacoes);
    } else {
      const filtradas = todasSolicitacoes.filter(s => s.tipo === tabAtual);
      setSolicitacoesFiltradas(filtradas);
    }
    setError(null);
    setPage(1);
  };

  const handleSelecionarSolicitacao = (solicitacao) => {
    sessionStorage.setItem('voltando_do_detalhe_admin', 'true');
    if (onSelectSolicitacao) {
      onSelectSolicitacao(solicitacao);
    }
  };

  const handleVoltarInicio = () => {
    limparStorage();
    if (onBack) {
      onBack();
    }
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
    setPage(1);
  };

  const formatarData = (dataHora) => {
    if (!dataHora) return "-";
    const data = new Date(dataHora);
    return data.toLocaleString("pt-BR");
  };

  const formatarCpfExibicao = (cpf) => {
    if (!cpf) return "-";
    const cpfStr = String(cpf);
    if (cpfStr.length === 11) {
      return cpfStr.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    return cpfStr;
  };

  const getStatusChip = (status) => {
    const statusNormalizado = String(status || "").toLowerCase().trim();
    const statusConfig = {
      "aberto": { color: "primary", label: "Aberto" },
      "em análise": { color: "warning", label: "Em Análise" },
      "em andamento": { color: "warning", label: "Em Andamento" },
      "atendida": { color: "success", label: "Atendida" },
      "concluído": { color: "success", label: "Concluído" },
      "concluido": { color: "success", label: "Concluído" },
      "finalizado": { color: "success", label: "Finalizado" },
      "cancelada": { color: "error", label: "Cancelada" },
      "cancelado": { color: "error", label: "Cancelado" }
    };
    const config = statusConfig[statusNormalizado] || { color: "default", label: status || "Desconhecido" };
    return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 600 }} />;
  };

  const handleTabChange = (event, newValue) => {
    setTabAtual(newValue);
    setPage(1);
  };

  const getContagemCards = () => {
    const todas = todasSolicitacoes;
    
    const concluidas = todas.filter(s => {
      const statusUpper = String(s.status || "").toUpperCase();
      return statusUpper === "CONCLUIDO" || 
             statusUpper === "FINALIZADO" || 
             statusUpper === "CONCLUÍDO";
    }).length;
    
    const canceladas = todas.filter(s => {
      const statusLower = String(s.status || "").toLowerCase();
      return statusLower.includes("cancel");
    }).length;
    
    const emAndamento = todas.length - concluidas - canceladas;
    
    return { 
      total: todas.length, 
      emAndamento, 
      concluidas, 
      canceladas 
    };
  };

  const getContagemPorTipo = (tipo) => {
    if (tipo === "todas") return todasSolicitacoes.length;
    return todasSolicitacoes.filter(s => s.tipo === tipo).length;
  };

  const dadosOrdenados = stableSort(solicitacoesFiltradas, getComparator(order, orderBy));
  const startIndex = (page - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const dadosPaginados = dadosOrdenados.slice(startIndex, endIndex);
  const totalPages = Math.ceil(dadosOrdenados.length / rowsPerPage);
  
  const contagensCards = getContagemCards();

  const headCells = isMobile ? [
    { id: 'protocolo', label: 'Protocolo', sortable: true },
    { id: 'status', label: 'Status', sortable: true },
    { id: 'detalhes', label: 'Detalhes', sortable: false, align: 'center' },
  ] : [
    { id: 'dataHora', label: 'Data/Hora', sortable: true },
    { id: 'protocolo', label: 'Protocolo', sortable: true },
    { id: 'nome', label: 'Solicitante', sortable: true },
    { id: 'cpf', label: 'CPF', sortable: true },
    { id: 'bairro', label: 'Bairro', sortable: true },
    { id: 'municipio', label: 'Município', sortable: true },
    { id: 'status', label: 'Status', sortable: true },
    { id: 'detalhes', label: 'Detalhes', sortable: false, align: 'center' },
  ];

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
      }}>
        <Container maxWidth="xl" sx={{ py: isMobile ? 2 : 4 }}>
          <Box sx={{ mb: isMobile ? 2 : 4, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
            <Button 
              onClick={handleVoltarInicio}
              startIcon={<ArrowBackIcon />}
              size={isMobile ? "small" : "medium"}
              sx={{ 
                color: "#1565C0",
                backgroundColor: alpha("#fff", 0.9),
                px: 2,
                py: 1,
                borderRadius: 2,
                "&:hover": {
                  backgroundColor: "#fff",
                  transform: "translateX(-4px)",
                },
                textTransform: "none",
                fontWeight: 500,
                transition: "all 0.3s ease",
              }}
            >
              Painel de controle
            </Button>
            
            <Typography 
              variant={isMobile ? "h5" : "h4"} 
              component="h1" 
              sx={{ 
                fontWeight: 700,
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
                fontSize: isMobile ? "1.5rem" : "auto",
              }}
            >
              <DashboardIcon sx={{ fontSize: isMobile ? 24 : 32, verticalAlign: "middle", mr: 1, color: "#1976D2" }} />
              {isMobile ? "Consultas" : "Consulta de Solicitações - Administrador"}
            </Typography>
          </Box>

          <Grid container spacing={isMobile ? 1 : 2} sx={{ mb: isMobile ? 2 : 4 }}>
            <Grid item xs={6} sm={3}>
              <Card sx={{ 
                textAlign: "center", 
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                color: "white",
                borderRadius: 3,
                transition: "transform 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 20px rgba(25, 118, 210, 0.3)",
                },
              }}>
                <CardContent sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1 : 2 }}>
                  <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">{contagensCards.total.toLocaleString()}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Total</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card sx={{ 
                textAlign: "center", 
                background: "linear-gradient(135deg, #ED6C02 0%, #FF9800 100%)",
                color: "white",
                borderRadius: 3,
                transition: "transform 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 20px rgba(237, 108, 2, 0.3)",
                },
              }}>
                <CardContent sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1 : 2 }}>
                  <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">{contagensCards.emAndamento.toLocaleString()}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Em Andamento</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card sx={{ 
                textAlign: "center", 
                background: "linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)",
                color: "white",
                borderRadius: 3,
                transition: "transform 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 20px rgba(46, 125, 50, 0.3)",
                },
              }}>
                <CardContent sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1 : 2 }}>
                  <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">{contagensCards.concluidas.toLocaleString()}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Concluídas</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Card sx={{ 
                textAlign: "center", 
                background: "linear-gradient(135deg, #C62828 0%, #EF5350 100%)",
                color: "white",
                borderRadius: 3,
                transition: "transform 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 8px 20px rgba(198, 40, 40, 0.3)",
                },
              }}>
                <CardContent sx={{ py: isMobile ? 1.5 : 2, px: isMobile ? 1 : 2 }}>
                  <Typography variant={isMobile ? "h5" : "h4"} fontWeight="bold">{contagensCards.canceladas.toLocaleString()}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Canceladas</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Paper sx={{ 
            mb: 3, 
            borderRadius: 3, 
            overflowX: 'auto',
            border: "1px solid rgba(21, 101, 192, 0.1)",
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #1976D2 0%, #42A5F5 100%)",
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3,
            },
          }}>
            <Tabs
              value={tabAtual}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                minHeight: isMobile ? 40 : 48,
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: isMobile ? '0.75rem' : '0.875rem',
                  minHeight: isMobile ? 40 : 48,
                  py: isMobile ? 0.5 : 1,
                  px: isMobile ? 1 : 2,
                  minWidth: isMobile ? 'auto' : 90,
                  '&.Mui-selected': {
                    color: '#1976D2',
                  },
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: '#1976D2',
                  height: 3,
                },
              }}
            >
              {tiposOrdenados.map((tipo) => (
                <Tab
                  key={tipo.id}
                  value={tipo.id}
                  label={
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: isMobile ? 0.5 : 1 }}>
                      <span>{isMobile ? tipo.icon : tipo.label}</span>
                      {!isMobile && (
                        <Badge
                          badgeContent={getContagemPorTipo(tipo.id)}
                          color="primary"
                          sx={{
                            '& .MuiBadge-badge': {
                              position: 'relative',
                              transform: 'none',
                              marginLeft: 1,
                              fontSize: '0.7rem',
                              height: 20,
                              minWidth: 20,
                              backgroundColor: '#1976D2',
                            }
                          }}
                        />
                      )}
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Paper>

          <Paper sx={{ 
            p: isMobile ? 2 : 3, 
            mb: 3, 
            borderRadius: 3,
            border: "1px solid rgba(21, 101, 192, 0.1)",
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #1976D2 0%, #42A5F5 100%)",
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3,
            },
          }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1" }}>
              Buscar por Protocolo
            </Typography>
            <Box sx={{ display: "flex", gap: isMobile ? 1 : 2, flexWrap: "wrap" }}>
              <TextField
                label="Número do Protocolo"
                variant="outlined"
                placeholder="Ex: 20241234-5"
                value={buscaProtocolo}
                onChange={(e) => setBuscaProtocolo(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleBuscarProtocolo()}
                sx={{ 
                  flex: 1, 
                  minWidth: isMobile ? 200 : 250,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: "#FAFAFA",
                    "&:hover fieldset": {
                      borderColor: "#1976D2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1976D2",
                    },
                  },
                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#1976D2",
                  },
                }}
                size={isMobile ? "small" : "medium"}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#1976D2" }} />
                    </InputAdornment>
                  )
                }}
              />
              <Button 
                variant="contained" 
                onClick={handleBuscarProtocolo} 
                disabled={!buscaProtocolo.trim()} 
                size={isMobile ? "small" : "medium"}
                sx={{
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  textTransform: "none",
                  "&:hover": {
                    background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                    transform: "translateY(-1px)",
                  },
                  transition: "all 0.3s ease",
                }}
              >
                Buscar
              </Button>
              <Button 
                variant="outlined" 
                onClick={handleLimparBusca} 
                size={isMobile ? "small" : "medium"}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  borderColor: "#1976D2",
                  color: "#1976D2",
                  "&:hover": {
                    borderColor: "#1976D2",
                    backgroundColor: alpha("#1976D2", 0.08),
                  },
                }}
              >
                Limpar
              </Button>
            </Box>
          </Paper>

          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress sx={{ color: "#1976D2" }} />
            </Box>
          )}
          
          {error && !loading && (
            <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {!loading && dadosPaginados.length > 0 && (
            <>
              <TableContainer component={Paper} sx={{ 
                borderRadius: 3, 
                overflowX: "auto",
                border: "1px solid rgba(21, 101, 192, 0.1)",
              }}>
                <Table stickyHeader size={isMobile ? "small" : "medium"}>
                  <TableHead>
                    <TableRow sx={{ background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
                      {headCells.map((headCell) => (
                        <TableCell key={headCell.id} align={headCell.align || 'left'} sx={{ py: isMobile ? 1 : 1.5 }}>
                          {headCell.sortable ? (
                            <TableSortLabel
                              active={orderBy === headCell.id}
                              direction={orderBy === headCell.id ? order : 'asc'}
                              onClick={() => handleRequestSort(headCell.id)}
                              sx={{ 
                                fontWeight: 700, 
                                color: "#0D47A1",
                                '& .MuiTableSortLabel-icon': {
                                  color: "#1976D2 !important",
                                },
                              }}
                            >
                              <span style={{ fontSize: isMobile ? '0.75rem' : 'inherit', fontWeight: 700 }}>
                                {headCell.label}
                              </span>
                            </TableSortLabel>
                          ) : (
                            <span style={{ fontSize: isMobile ? '0.75rem' : 'inherit', fontWeight: 700, color: "#0D47A1" }}>
                              {headCell.label}
                            </span>
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dadosPaginados.map((solicitacao, index) => (
                      <TableRow
                        key={solicitacao.id}
                        hover
                        onClick={() => handleSelecionarSolicitacao(solicitacao)}
                        sx={{ 
                          cursor: "pointer",
                          backgroundColor: index % 2 === 0 ? "white" : alpha("#E3F2FD", 0.3),
                          "&:hover": {
                            backgroundColor: alpha("#1976D2", 0.08),
                          },
                        }}
                      >
                        {isMobile ? (
                          <>
                            <TableCell>
                              <Typography variant="body2" fontFamily="monospace" fontWeight={600} fontSize="0.75rem" color="#1976D2">
                                {solicitacao.protocolo}
                              </Typography>
                              <Typography variant="caption" display="block" color="textSecondary">
                                {formatarData(solicitacao.dataHora)}
                              </Typography>
                              <Typography variant="caption" display="block" color="textSecondary" fontWeight={500}>
                                {solicitacao.nome || "-"}
                              </Typography>
                            </TableCell>
                            <TableCell>{getStatusChip(solicitacao.status)}</TableCell>
                            <TableCell align="center">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelecionarSolicitacao(solicitacao);
                                }}
                                title="Ver detalhes"
                                sx={{
                                  color: "#1976D2",
                                  "&:hover": {
                                    backgroundColor: alpha("#1976D2", 0.1),
                                    transform: "scale(1.1)",
                                  },
                                  transition: "all 0.3s ease",
                                }}
                              >
                                <FolderOpenIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell>{formatarData(solicitacao.dataHora)}</TableCell>
                            <TableCell>
                              <Typography variant="body2" fontFamily="monospace" fontWeight={600} color="#1976D2">
                                {solicitacao.protocolo}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" noWrap sx={{ maxWidth: 150, fontWeight: 500 }}>
                                {solicitacao.nome || "-"}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontFamily="monospace">
                                {formatarCpfExibicao(solicitacao.cpf)}
                              </Typography>
                            </TableCell>
                            <TableCell>{solicitacao.bairro || "-"}</TableCell>
                            <TableCell>{solicitacao.municipio || "-"}</TableCell>
                            <TableCell>{getStatusChip(solicitacao.status)}</TableCell>
                            <TableCell align="center">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelecionarSolicitacao(solicitacao);
                                }}
                                title="Ver detalhes"
                                sx={{
                                  color: "#1976D2",
                                  "&:hover": {
                                    backgroundColor: alpha("#1976D2", 0.1),
                                    transform: "scale(1.1)",
                                  },
                                  transition: "all 0.3s ease",
                                }}
                              >
                                <FolderOpenIcon />
                              </IconButton>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 4, mb: 2 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(e, v) => setPage(v)}
                    color="primary"
                    size={isMobile ? "small" : "large"}
                    showFirstButton={!isMobile}
                    showLastButton={!isMobile}
                    sx={{
                      "& .MuiPaginationItem-root": {
                        borderRadius: 2,
                        "&.Mui-selected": {
                          background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                          color: "white",
                        },
                      },
                    }}
                  />
                </Box>
              )}

              <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500, fontSize: isMobile ? "0.7rem" : "0.875rem" }}>
                  Mostrando {startIndex + 1} a {Math.min(endIndex, dadosOrdenados.length)} de {dadosOrdenados.length}
                </Typography>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500, fontSize: isMobile ? "0.7rem" : "0.875rem" }}>
                  Página {page} de {totalPages}
                </Typography>
              </Box>
            </>
          )}

          {!loading && dadosPaginados.length === 0 && !error && (
            <Paper sx={{ 
              p: 4, 
              textAlign: "center", 
              borderRadius: 3,
              border: "1px solid rgba(21, 101, 192, 0.1)",
            }}>
              <Typography variant="body1" color="textSecondary">
                Nenhuma solicitação encontrada
              </Typography>
            </Paper>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default ConsultaAdmin;