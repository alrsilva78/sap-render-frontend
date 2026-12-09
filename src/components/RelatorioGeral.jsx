// src/components/RelatorioGeral.jsx - VERSÃO CORRIGIDA COM HTTPS
import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  AppBar,
  Toolbar,
  Grid,
  Card,
  CardContent,
  Button,
  ThemeProvider,
  createTheme,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  TableSortLabel,
  TextField,
  alpha,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  BarChart as BarChartIcon,
  TableChart as TableChartIcon,
  PieChart as PieChartIcon,
  FilterList as FilterListIcon,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";
import GraficoRegional from "./GraficoRegional";

const theme = createTheme({
  palette: {
    primary: { main: "#1976D2", light: "#42A5F5", dark: "#1565C0" },
    secondary: { main: "#00A859", light: "#4CD98C", dark: "#008040" },
    warning: { main: "#FF9800", light: "#FFB74D", dark: "#F57C00" },
    error: { main: "#F44336", light: "#ff7961", dark: "#d32f2f" },
    info: { main: "#9C27B0", light: "#BA68C8", dark: "#7B1FA2" },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, color: "#0D47A1" },
    h5: { fontWeight: 600, color: "#1A2C3E" },
    body1: { color: "#4A5568" },
  },
  shape: { borderRadius: 12 },
});

// 🔧 CORREÇÃO: URL da API no Render (usa HTTPS e domínio correto)
const API_BASE_URL = (() => {
  // Verifica se está no Render (domínio contém onrender.com)
  if (window.location.hostname.includes('onrender.com')) {
    // Usa o mesmo domínio do frontend (HTTPS)
    return window.location.origin;
  }
  // Ambiente local (desenvolvimento)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8080';
  }
  // Outros ambientes (ex: produção com domínio próprio)
  return `https://${window.location.hostname}:8080`;
})();

console.log('🔧 [RelatorioGeral] API_BASE_URL configurada:', API_BASE_URL);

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
      localStorage.removeItem('adminData');
      return null;
    }
  } catch (e) {
    console.error("Erro ao verificar token:", e);
  }
  
  return token;
};

const fetchWithAuth = async (url, options = {}) => {
  const token = getValidToken();
  if (!token) {
    throw new Error("Token de autenticação não disponível. Faça login novamente.");
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      ...options.headers,
    },
    // 🔧 Importante para Render: permitir credenciais
    credentials: 'same-origin',
  });

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('adminData');
    window.location.href = '/';
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  return response;
};

const CORES_GRAFICO = [
  "#1976D2",
  "#00A859",
  "#FF9800",
  "#9C27B0",
  "#F44336",
  "#2196F3",
  "#4CAF50",
  "#FF5722",
];

const getDataFormatada = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDataInicioPadrao = () => {
  const date = new Date();
  date.setDate(date.getDate() - 31);
  return getDataFormatada(date);
};

const formatarDataLocal = (dataISO) => {
  if (!dataISO) return "";
  const data = new Date(dataISO);
  return data.toLocaleString("pt-BR");
};

// 🔥 FUNÇÃO DE STATUS CORRIGIDA - IGUAL AO CONSULTA.JSX
const getStatusChip = (status) => {
  const statusNormalizado = String(status || "").toLowerCase().trim();
  const statusConfig = {
    "aberto": { color: "primary", label: "Aberto" },
    "em análise": { color: "warning", label: "Em Análise" },
    "em andamento": { color: "warning", label: "Em Andamento" },
    "atendida": { color: "success", label: "Atendida" },
    "concluído": { color: "success", label: "Concluído" },
    "concluido": { color: "success", label: "Concluído" },
    "cancelada": { color: "error", label: "Cancelada" },
    "cancelado": { color: "error", label: "Cancelado" }
  };
  const config = statusConfig[statusNormalizado] || { color: "default", label: status || "Desconhecido" };
  return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 600, borderRadius: 2 }} />;
};

const RelatorioGeral = ({ onBack }) => {
  const [abaAtiva, setAbaAtiva] = useState(0);
  const [dataInicio, setDataInicio] = useState(getDataInicioPadrao());
  const [dataFim, setDataFim] = useState(getDataFormatada(new Date()));
  const [tipoSelecionado, setTipoSelecionado] = useState("");
  const [statusSelecionado, setStatusSelecionado] = useState("");
  const [bairroSelecionado, setBairroSelecionado] = useState("");

  const [solicitacoes, setSolicitacoes] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [tiposDisponiveis, setTiposDisponiveis] = useState([]);
  const [statusDisponiveis, setStatusDisponiveis] = useState([]);
  const [bairrosDisponiveis, setBairrosDisponiveis] = useState([]);

  const [loading, setLoading] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState("dataHora");
  const [sortDir, setSortDir] = useState("desc");

  const carregarFiltros = useCallback(async () => {
    try {
      console.log("Carregando filtros...");

      const [tiposRes, statusRes, bairrosRes] = await Promise.all([
        fetchWithAuth(`${API_BASE_URL}/api/relatorio/tipos`),
        fetchWithAuth(`${API_BASE_URL}/api/relatorio/status`),
        fetchWithAuth(`${API_BASE_URL}/api/relatorio/bairros`),
      ]);

      if (tiposRes.ok) setTiposDisponiveis(await tiposRes.json());
      if (statusRes.ok) setStatusDisponiveis(await statusRes.json());
      if (bairrosRes.ok) setBairrosDisponiveis(await bairrosRes.json());
    } catch (err) {
      console.error("Erro ao carregar filtros:", err);
      setError("Erro ao carregar filtros: " + err.message);
    }
  }, []);

  const carregarResumo = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (dataInicio)
        params.append(
          "dataInicio",
          new Date(dataInicio + "T00:00:00").toISOString(),
        );
      if (dataFim)
        params.append("dataFim", new Date(dataFim + "T23:59:59").toISOString());
      if (tipoSelecionado) params.append("tipo", tipoSelecionado);
      if (statusSelecionado) params.append("status", statusSelecionado);
      if (bairroSelecionado) params.append("bairro", bairroSelecionado);

      console.log("Carregando resumo com parâmetros:", params.toString());

      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/relatorio/resumo?${params}`,
      );

      if (response.ok) {
        const data = await response.json();
        setResumo(data);
        console.log("Resumo carregado:", data);
      } else {
        console.error("Erro ao carregar resumo:", response.status);
      }
    } catch (err) {
      console.error("Erro ao carregar resumo:", err);
      setError("Erro ao carregar resumo: " + err.message);
    }
  }, [
    dataInicio,
    dataFim,
    tipoSelecionado,
    statusSelecionado,
    bairroSelecionado,
  ]);

  const carregarSolicitacoes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (dataInicio)
        params.append(
          "dataInicio",
          new Date(dataInicio + "T00:00:00").toISOString(),
        );
      if (dataFim)
        params.append("dataFim", new Date(dataFim + "T23:59:59").toISOString());
      if (tipoSelecionado) params.append("tipo", tipoSelecionado);
      if (statusSelecionado) params.append("status", statusSelecionado);
      if (bairroSelecionado) params.append("bairro", bairroSelecionado);
      params.append("page", page - 1);
      params.append("size", 10);
      params.append("sortBy", sortBy);
      params.append("sortDir", sortDir);

      console.log("Carregando solicitações com parâmetros:", params.toString());

      const response = await fetchWithAuth(
        `${API_BASE_URL}/api/relatorio/solicitacoes?${params}`,
      );

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setSolicitacoes(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
      console.log(
        "Solicitações carregadas:",
        data.content?.length,
        "registros",
      );
    } catch (err) {
      console.error("Erro ao carregar solicitações:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    dataInicio,
    dataFim,
    tipoSelecionado,
    statusSelecionado,
    bairroSelecionado,
    page,
    sortBy,
    sortDir,
  ]);

  const handleExportar = async () => {
    setExportando(true);
    setError(null);

    try {
      const token = getValidToken();
      if (!token) throw new Error("Token de autenticação não disponível");

      const params = new URLSearchParams();
      if (dataInicio)
        params.append(
          "dataInicio",
          new Date(dataInicio + "T00:00:00").toISOString(),
        );
      if (dataFim)
        params.append("dataFim", new Date(dataFim + "T23:59:59").toISOString());
      if (tipoSelecionado) params.append("tipo", tipoSelecionado);
      if (statusSelecionado) params.append("status", statusSelecionado);
      if (bairroSelecionado) params.append("bairro", bairroSelecionado);

      console.log("Exportando relatório com parâmetros:", params.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/relatorio/exportar?${params}`,
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
          credentials: 'same-origin',
        },
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('adminData');
        window.location.href = '/';
        throw new Error("Sessão expirada. Faça login novamente.");
      }

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio_${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      console.log("Relatório exportado com sucesso!");
    } catch (err) {
      console.error("Erro ao exportar:", err);
      setError("Erro ao exportar relatório: " + err.message);
    } finally {
      setExportando(false);
    }
  };

  const handleLimparFiltros = () => {
    setDataInicio(getDataInicioPadrao());
    setDataFim(getDataFormatada(new Date()));
    setTipoSelecionado("");
    setStatusSelecionado("");
    setBairroSelecionado("");
    setPage(1);
  };

  const handleSort = (field) => {
    const isAsc = sortBy === field && sortDir === "asc";
    setSortDir(isAsc ? "desc" : "asc");
    setSortBy(field);
    setPage(1);
  };

  useEffect(() => {
    carregarFiltros();
  }, [carregarFiltros]);

  useEffect(() => {
    if (dataInicio && dataFim) {
      carregarResumo();
      carregarSolicitacoes();
    }
  }, [carregarResumo, carregarSolicitacoes, dataInicio, dataFim]);

  const dadosPorTipo = resumo?.solicitacoesPorTipo
    ? Object.entries(resumo.solicitacoesPorTipo).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  const dadosPorStatus = resumo?.solicitacoesPorStatus
    ? Object.entries(resumo.solicitacoesPorStatus).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  const dadosPorBairro = resumo?.solicitacoesPorBairro
    ? Object.entries(resumo.solicitacoesPorBairro).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
      }}>
        <AppBar
          position="static"
          color="transparent"
          elevation={0}
          sx={{ 
            borderBottom: "1px solid",
            borderColor: alpha("#1976D2", 0.1),
            backgroundColor: alpha("#fff", 0.95),
            backdropFilter: "blur(10px)",
          }}
        >
          <Toolbar>
            <Button
              onClick={onBack}
              startIcon={<ArrowBackIcon />}
              size="small"
              sx={{
                color: "#1565C0",
                backgroundColor: alpha("#fff", 0.9),
                px: 2,
                py: 0.75,
                borderRadius: 2,
                mr: 2,
                "&:hover": {
                  backgroundColor: "#fff",
                  transform: "translateX(-4px)",
                },
                textTransform: "none",
                fontWeight: 500,
                transition: "all 0.3s ease",
              }}
            >
              Voltar
            </Button>
            <Typography
              variant="h6"
              sx={{ 
                fontWeight: 700,
                background: "linear-gradient(135deg, #FF9800 0%, #FFB74D 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              📊 Relatório Geral - Belford Roxo
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              variant="contained"
              size="small"
              onClick={handleExportar}
              disabled={exportando}
              startIcon={
                exportando ? <CircularProgress size={20} sx={{ color: "white" }} /> : <DownloadIcon />
              }
              sx={{ 
                mr: 1,
                borderRadius: 2,
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                textTransform: "none",
                "&:hover": {
                  background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                },
              }}
            >
              Exportar
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                carregarResumo();
                carregarSolicitacoes();
              }}
              startIcon={<RefreshIcon />}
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
              Atualizar
            </Button>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Filtros */}
          <Paper sx={{ 
            p: 3, 
            mb: 4, 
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
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <FilterListIcon sx={{ mr: 1, color: "#1976D2" }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#0D47A1" }}>
                Filtros de Pesquisa
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button
                variant="text"
                size="small"
                onClick={handleLimparFiltros}
                startIcon={<ClearIcon />}
                sx={{
                  color: "#1976D2",
                  borderRadius: 2,
                  "&:hover": {
                    backgroundColor: alpha("#1976D2", 0.08),
                  },
                }}
              >
                Limpar Filtros
              </Button>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Data Início"
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover fieldset": { borderColor: "#1976D2" },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Data Fim"
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover fieldset": { borderColor: "#1976D2" },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: "#1976D2" }}>Tipo</InputLabel>
                  <Select
                    value={tipoSelecionado}
                    onChange={(e) => setTipoSelecionado(e.target.value)}
                    label="Tipo"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {tiposDisponiveis.map((tipo) => (
                      <MenuItem key={tipo} value={tipo}>
                        {tipo}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: "#1976D2" }}>Status</InputLabel>
                  <Select
                    value={statusSelecionado}
                    onChange={(e) => setStatusSelecionado(e.target.value)}
                    label="Status"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {statusDisponiveis.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth variant="outlined">
                  <InputLabel sx={{ color: "#1976D2" }}>Bairro</InputLabel>
                  <Select
                    value={bairroSelecionado}
                    onChange={(e) => setBairroSelecionado(e.target.value)}
                    label="Bairro"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    {bairrosDisponiveis.map((bairro) => (
                      <MenuItem key={bairro} value={bairro}>
                        {bairro}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    setPage(1);
                    carregarSolicitacoes();
                  }}
                  sx={{ 
                    height: "56px",
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    textTransform: "none",
                    "&:hover": {
                      background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                    },
                  }}
                  startIcon={<SearchIcon />}
                >
                  Aplicar Filtros
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Cards de Resumo */}
          {resumo && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)", 
                  color: "white",
                  transition: "transform 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 8px 20px rgba(25, 118, 210, 0.3)",
                  },
                }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight="bold">
                      {resumo.totalSolicitacoes}
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Total de Solicitações</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  background: "linear-gradient(135deg, #00A859 0%, #4CD98C 100%)", 
                  color: "white",
                  transition: "transform 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 8px 20px rgba(0, 168, 89, 0.3)",
                  },
                }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight="bold">
                      {resumo.totalConcluidas}
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Concluídas</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  background: "linear-gradient(135deg, #FF9800 0%, #FFB74D 100%)", 
                  color: "white",
                  transition: "transform 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 8px 20px rgba(255, 152, 0, 0.3)",
                  },
                }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight="bold">
                      {resumo.totalPendentes}
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Pendentes</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ 
                  borderRadius: 3, 
                  background: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)", 
                  color: "white",
                  transition: "transform 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "0 8px 20px rgba(156, 39, 176, 0.3)",
                  },
                }}>
                  <CardContent>
                    <Typography variant="h3" fontWeight="bold">
                      {resumo.percentualConclusao}%
                    </Typography>
                    <Typography sx={{ opacity: 0.9 }}>Percentual de Conclusão</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2, borderRadius: 2 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {/* Abas */}
          <Paper sx={{ 
            mb: 2, 
            borderRadius: 3,
            border: "1px solid rgba(21, 101, 192, 0.1)",
          }}>
            <Tabs 
              value={abaAtiva} 
              onChange={(e, v) => setAbaAtiva(v)} 
              centered
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  "&.Mui-selected": {
                    color: "#1976D2",
                  },
                },
                "& .MuiTabs-indicator": {
                  backgroundColor: "#1976D2",
                  height: 3,
                },
              }}
            >
              <Tab icon={<TableChartIcon />} label="Lista de Solicitações" />
              <Tab icon={<BarChartIcon />} label="Gráficos" />
              <Tab icon={<PieChartIcon />} label="Dashboard Regional" />
            </Tabs>
          </Paper>

          {/* Conteúdo das Abas */}
          <Paper sx={{ 
            p: 3, 
            minHeight: 500, 
            borderRadius: 3,
            border: "1px solid rgba(21, 101, 192, 0.1)",
          }}>
            {abaAtiva === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: "#0D47A1" }}>
                  📋 Lista de Solicitações{" "}
                  {totalElements > 0 && `(${totalElements} registros)`}
                </Typography>

                {loading ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                    <CircularProgress sx={{ color: "#1976D2" }} />
                  </Box>
                ) : solicitacoes.length === 0 ? (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Nenhuma solicitação encontrada com os filtros selecionados.
                  </Alert>
                ) : (
                  <>
                    <TableContainer sx={{ borderRadius: 2 }}>
                      <Table>
                        <TableHead sx={{ background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
                          <TableRow>
                            <TableCell>
                              <TableSortLabel
                                active={sortBy === "protocolo"}
                                direction={sortDir}
                                onClick={() => handleSort("protocolo")}
                                sx={{ fontWeight: 700, color: "#0D47A1" }}
                              >
                                Protocolo
                              </TableSortLabel>
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Nome</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Bairro</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Tipo</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Status</TableCell>
                            <TableCell>
                              <TableSortLabel
                                active={sortBy === "dataHora"}
                                direction={sortDir}
                                onClick={() => handleSort("dataHora")}
                                sx={{ fontWeight: 700, color: "#0D47A1" }}
                              >
                                Data/Hora
                              </TableSortLabel>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {solicitacoes.map((solicitacao, index) => (
                            <TableRow 
                              key={solicitacao.id} 
                              hover
                              sx={{
                                backgroundColor: index % 2 === 0 ? "white" : alpha("#E3F2FD", 0.3),
                                "&:hover": {
                                  backgroundColor: alpha("#1976D2", 0.08),
                                },
                              }}
                            >
                              <TableCell>
                                <Typography variant="body2" fontWeight={600} color="#1976D2">
                                  {solicitacao.protocolo}
                                </Typography>
                              </TableCell>
                              <TableCell>{solicitacao.nome}</TableCell>
                              <TableCell>
                                <Chip
                                  label={solicitacao.bairro || "N/I"}
                                  size="small"
                                  variant="outlined"
                                  sx={{ borderRadius: 2 }}
                                />
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={solicitacao.tipo || "N/I"}
                                  size="small"
                                  sx={{ borderRadius: 2 }}
                                />
                              </TableCell>
                              <TableCell>
                                {getStatusChip(solicitacao.status)}
                              </TableCell>
                              <TableCell>
                                {formatarDataLocal(solicitacao.dataHora)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                      <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(e, v) => setPage(v)}
                        color="primary"
                        size="large"
                        showFirstButton
                        showLastButton
                        siblingCount={1}
                        boundaryCount={1}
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
                  </>
                )}
              </Box>
            )}

            {abaAtiva === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: "#0D47A1" }}>
                  📊 Análise Gráfica
                </Typography>

                <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                    <Paper sx={{ 
                      p: 3, 
                      borderRadius: 3, 
                      border: "1px solid rgba(21, 101, 192, 0.1)",
                    }} elevation={2}>
                      <Typography
                        variant="subtitle1"
                        gutterBottom
                        textAlign="center"
                        sx={{ fontWeight: 600, color: "#0D47A1" }}
                      >
                        Solicitações por Tipo
                      </Typography>
                      {dadosPorTipo.length === 0 ? (
                        <Typography textAlign="center" color="textSecondary">
                          Sem dados
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height={350}>
                          <BarChart data={dadosPorTipo}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="name"
                              angle={-45}
                              textAnchor="end"
                              height={100}
                            />
                            <YAxis />
                            <RechartsTooltip />
                            <Bar dataKey="value" fill="#1976D2" />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </Paper>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Paper sx={{ 
                      p: 3, 
                      borderRadius: 3, 
                      border: "1px solid rgba(21, 101, 192, 0.1)",
                    }} elevation={2}>
                      <Typography
                        variant="subtitle1"
                        gutterBottom
                        textAlign="center"
                        sx={{ fontWeight: 600, color: "#0D47A1" }}
                      >
                        Solicitações por Status
                      </Typography>
                      {dadosPorStatus.length === 0 ? (
                        <Typography textAlign="center" color="textSecondary">
                          Sem dados
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height={350}>
                          <RechartsPieChart>
                            <Pie
                              data={dadosPorStatus}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) =>
                                `${name}: ${(percent * 100).toFixed(0)}%`
                              }
                              outerRadius={120}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {dadosPorStatus.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={CORES_GRAFICO[index % CORES_GRAFICO.length]}
                                />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      )}
                    </Paper>
                  </Grid>

                  <Grid item xs={12}>
                    <Paper sx={{ 
                      p: 3, 
                      borderRadius: 3, 
                      border: "1px solid rgba(21, 101, 192, 0.1)",
                    }} elevation={2}>
                      <Typography
                        variant="subtitle1"
                        gutterBottom
                        textAlign="center"
                        sx={{ fontWeight: 600, color: "#0D47A1" }}
                      >
                        Solicitações por Bairro
                      </Typography>
                      {dadosPorBairro.length === 0 ? (
                        <Typography textAlign="center" color="textSecondary">
                          Sem dados
                        </Typography>
                      ) : (
                        <ResponsiveContainer width="100%" height={400}>
                          <BarChart data={dadosPorBairro} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={150} />
                            <RechartsTooltip />
                            <Bar dataKey="value" fill="#FF9800" />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            )}

            {abaAtiva === 2 && (
              <Box>
                <GraficoRegional onBack={() => {}} />
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default RelatorioGeral;