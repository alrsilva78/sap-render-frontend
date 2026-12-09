// src/components/Consulta.jsx - VERSÃO ESTILIZADA COM PADRÃO LOGIN
import React, { useState, useCallback, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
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
  alpha,
} from "@mui/material";

import {
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  FolderOpen as FolderOpenIcon,
  PersonSearch as PersonSearchIcon,
  Refresh as RefreshIcon,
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
// render

const getApiUrl = () => {
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://${window.location.hostname}`;  // URL dinâmica
  }
  return 'http://localhost:8080';
};

const API_BASE_URL = getApiUrl();

const validarCPF = (cpf) => {
  cpf = cpf.replace(/[^\d]/g, "");
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i)) * (10 - i);
  let resto = 11 - (soma % 11);
  let digitoVerificador1 = resto === 10 || resto === 11 ? 0 : resto;
  if (digitoVerificador1 !== parseInt(cpf.charAt(9))) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i)) * (11 - i);
  resto = 11 - (soma % 11);
  let digitoVerificador2 = resto === 10 || resto === 11 ? 0 : resto;
  return digitoVerificador2 === parseInt(cpf.charAt(10));
};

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

function Consulta({ onBack, onSelectSolicitacao, estadoSalvo, onSalvarEstado }) {
  const [cpfInformado, setCpfInformado] = useState("");
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [filtradas, setFiltradas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [cpfConsultado, setCpfConsultado] = useState(estadoSalvo?.cpfConsultado || null);
  const [buscaProtocolo, setBuscaProtocolo] = useState(estadoSalvo?.buscaProtocolo || "");
  const [order, setOrder] = useState(estadoSalvo?.order || 'desc');
  const [orderBy, setOrderBy] = useState(estadoSalvo?.orderBy || 'dataHora');
  const [page, setPage] = useState(estadoSalvo?.page || 1);
  const rowsPerPage = 10;

  useEffect(() => {
    if (onSalvarEstado && cpfConsultado) {
      onSalvarEstado({
        cpfConsultado,
        page,
        order,
        orderBy,
        buscaProtocolo
      });
    }
  }, [cpfConsultado, page, order, orderBy, buscaProtocolo, onSalvarEstado]);

  const carregarSolicitacoes = useCallback(async (cpf) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/home/solicitacoes/consultar/${cpf}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Acesso negado. Verifique se o backend permite acesso sem autenticação.");
        }
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setSolicitacoes(data);
      setFiltradas(data);
      if (data.length === 0) setError("Nenhuma solicitação encontrada para este CPF");
      
    } catch (err) {
      console.error("Erro ao carregar solicitações:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (cpfConsultado && solicitacoes.length === 0) {
      carregarSolicitacoes(cpfConsultado);
    }
  }, [cpfConsultado, carregarSolicitacoes, solicitacoes.length]);

  const formatarCpfInput = (value) => {
    const cpf = value.replace(/[^\d]/g, "");
    if (cpf.length <= 3) return cpf;
    if (cpf.length <= 6) return `${cpf.slice(0, 3)}.${cpf.slice(3)}`;
    if (cpf.length <= 9) return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6)}`;
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9, 11)}`;
  };

  const handleCpfChange = (e) => {
    const valor = e.target.value;
    const apenasNumeros = valor.replace(/[^\d]/g, "");
    if (apenasNumeros.length <= 11) {
      const novoCpf = formatarCpfInput(valor);
      setCpfInformado(novoCpf);
      if (error) setError(null);
    }
  };

  const handleConsultarCpf = () => {
    const cpfNumeros = cpfInformado.replace(/[^\d]/g, "");
    if (!validarCPF(cpfNumeros)) {
      setError("CPF inválido. Digite um CPF válido");
      return;
    }
    setError(null);
    setCpfConsultado(cpfNumeros);
    setPage(1);
    setOrder('desc');
    setOrderBy('dataHora');
    setBuscaProtocolo("");
    carregarSolicitacoes(cpfNumeros);
  };

  const handleVoltarInicio = () => {
    if (onBack) {
      onBack();
    }
  };

  const handleBuscarProtocolo = () => {
    if (!buscaProtocolo.trim()) {
      setFiltradas(solicitacoes);
      return;
    }
    const filtradasPorProtocolo = solicitacoes.filter(s =>
      s.protocolo.toLowerCase().includes(buscaProtocolo.toLowerCase())
    );
    setFiltradas(filtradasPorProtocolo);
    setPage(1);
    if (filtradasPorProtocolo.length === 0) {
      setError("Nenhum protocolo encontrado com este número");
    } else {
      setError(null);
    }
  };

  const handleLimparBusca = () => {
    setBuscaProtocolo("");
    setFiltradas(solicitacoes);
    setError(null);
    setPage(1);
  };

  const handleSelecionarSolicitacao = (solicitacao) => {
    if (onSelectSolicitacao) {
      onSelectSolicitacao(solicitacao);
    }
  };

  const handleRecarregar = () => {
    if (cpfConsultado) {
      carregarSolicitacoes(cpfConsultado);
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
      "cancelada": { color: "error", label: "Cancelada" },
      "cancelado": { color: "error", label: "Cancelado" }
    };
    const config = statusConfig[statusNormalizado] || { color: "default", label: status || "Desconhecido" };
    return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 600 }} />;
  };

  const tipoLabel = {
    iluminacao: "💡 Iluminação pública",
    poda: "🌳 Poda de árvore",
    tapa_buraco: "🕳️ Tapa buraco",
    asfalto: "🛣️ Asfalto",
    coleta_lixo: "🗑️ Coleta de lixo",
    saneamento: "🚰 Saneamento",
  };

  const dadosOrdenados = stableSort(filtradas, getComparator(order, orderBy));
  const startIndex = (page - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const dadosPaginados = dadosOrdenados.slice(startIndex, endIndex);
  const totalPages = Math.ceil(dadosOrdenados.length / rowsPerPage);

  const headCells = [
    { id: 'dataHora', label: 'Data/Hora', sortable: true },
    { id: 'protocolo', label: 'Protocolo', sortable: true },
    { id: 'tipo', label: 'Tipo', sortable: true },
    { id: 'bairro', label: 'Bairro', sortable: true },
    { id: 'municipio', label: 'Município', sortable: true },
    { id: 'status', label: 'Status', sortable: true },
    { id: 'detalhes', label: 'Detalhes', sortable: false, align: 'center' },
  ];

  // Tela de CPF
  if (!cpfConsultado) {
    return (
      <ThemeProvider theme={theme}>
        <Box sx={{ 
          minHeight: "100vh", 
          background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        }}>
          <Container maxWidth="sm" sx={{ py: 8 }}>
            <Box sx={{ mb: 4 }}>
              <Button 
                onClick={handleVoltarInicio}
                startIcon={<ArrowBackIcon />}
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
                Voltar ao início
              </Button>
            </Box>
            
            <Card sx={{ 
              borderRadius: 4,
              position: "relative",
              overflow: "hidden",
              border: "1px solid rgba(21, 101, 192, 0.1)",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                background: "linear-gradient(90deg, #1976D2 0%, #42A5F5 100%)",
              },
            }}>
              <CardContent sx={{ p: 4, textAlign: "center" }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    margin: "0 auto",
                    mb: 2,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
                  }}
                >
                  <PersonSearchIcon sx={{ fontSize: 40, color: "white" }} />
                </Box>
                
                <Typography 
                  variant="h4" 
                  component="h1" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 700,
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    mb: 1,
                  }}
                >
                  Consultar Solicitações
                </Typography>
                
                <Typography variant="body1" sx={{ color: "#1565C0", fontWeight: 500, mb: 4 }}>
                  Digite seu CPF para consultar suas solicitações
                </Typography>
                
                <TextField
                  label="CPF"
                  variant="outlined"
                  placeholder="000.000.000-00"
                  value={cpfInformado}
                  onChange={handleCpfChange}
                  onKeyPress={(e) => e.key === "Enter" && handleConsultarCpf()}
                  fullWidth
                  sx={{ 
                    mb: 3,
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
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonSearchIcon sx={{ color: "#1976D2" }} />
                      </InputAdornment>
                    ),
                  }}
                />
                
                {error && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                    {error}
                  </Alert>
                )}
                
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleConsultarCpf}
                  disabled={!cpfInformado || cpfInformado.replace(/[^\d]/g, "").length !== 11}
                  sx={{
                    py: 1.5,
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    textTransform: "none",
                    fontSize: "1rem",
                    fontWeight: 600,
                    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                      transform: "translateY(-1px)",
                      boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Consultar
                </Button>
              </CardContent>
            </Card>
          </Container>
        </Box>
      </ThemeProvider>
    );
  }

  // Tela de resultados
  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
      }}>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
            <Button 
              onClick={handleVoltarInicio}
              startIcon={<ArrowBackIcon />}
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
              Voltar ao início
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRecarregar}
              disabled={loading}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                borderColor: "#1976D2",
                color: "#1976D2",
                "&:hover": {
                  borderColor: "#1976D2",
                  backgroundColor: alpha("#1976D2", 0.08),
                  transform: "translateY(-1px)",
                },
                transition: "all 0.3s ease",
              }}
            >
              {loading ? "Atualizando..." : "Atualizar"}
            </Button>
          </Box>

          <Paper sx={{ 
            p: 3, 
            mb: 3, 
            background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
            borderRadius: 3,
            position: "relative",
            overflow: "hidden",
          }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <PersonSearchIcon sx={{ fontSize: 32, color: "white" }} />
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8, color: "white", mb: 0.5 }}>
                  CPF Consultado
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: "white", fontFamily: "monospace" }}>
                  {formatarCpfExibicao(cpfConsultado)}
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Paper sx={{ 
            p: 3, 
            mb: 3, 
            borderRadius: 3,
            border: "1px solid rgba(21, 101, 192, 0.1)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #1976D2 0%, #42A5F5 100%)",
            },
          }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1" }}>
              Buscar por Protocolo
            </Typography>
            
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <TextField
                label="Número do Protocolo"
                variant="outlined"
                placeholder="Ex: 20241234-5"
                value={buscaProtocolo}
                onChange={(e) => setBuscaProtocolo(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleBuscarProtocolo()}
                sx={{ 
                  flex: 1, 
                  minWidth: 250,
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
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#1976D2" }} />
                    </InputAdornment>
                  ),
                }}
              />
              
              <Button 
                variant="contained" 
                onClick={handleBuscarProtocolo} 
                disabled={!buscaProtocolo.trim()}
                sx={{
                  px: 4,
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
                overflow: "hidden",
                border: "1px solid rgba(21, 101, 192, 0.1)",
              }}>
                <Table>
                  <TableHead sx={{ background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
                    <TableRow>
                      {headCells.map((headCell) => (
                        <TableCell key={headCell.id} align={headCell.align || 'left'}>
                          {headCell.sortable ? (
                            <TableSortLabel 
                              active={orderBy === headCell.id} 
                              direction={orderBy === headCell.id ? order : 'asc'} 
                              onClick={() => handleRequestSort(headCell.id)}
                              sx={{ fontWeight: 700, color: "#0D47A1" }}
                            >
                              {headCell.label}
                            </TableSortLabel>
                          ) : (
                            <strong style={{ color: "#0D47A1" }}>{headCell.label}</strong>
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
                        <TableCell>{formatarData(solicitacao.dataHora)}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace" fontWeight={600} color="#1976D2">
                            {solicitacao.protocolo}
                          </Typography>
                        </TableCell>
                        <TableCell>{tipoLabel[solicitacao.tipo] || solicitacao.tipo}</TableCell>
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
                            sx={{
                              color: "#1976D2",
                              "&:hover": {
                                backgroundColor: alpha("#1976D2", 0.1),
                                transform: "scale(1.1)",
                              },
                              transition: "all 0.3s ease",
                            }}
                            title="Detalhes"
                          >
                            <FolderOpenIcon />
                          </IconButton>
                        </TableCell>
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
                    size="large" 
                    showFirstButton 
                    showLastButton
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
              
              <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500 }}>
                  Mostrando {startIndex + 1} a {Math.min(endIndex, dadosOrdenados.length)} de {dadosOrdenados.length}
                </Typography>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500 }}>
                  Página {page} de {totalPages}
                </Typography>
              </Box>
            </>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default Consulta;