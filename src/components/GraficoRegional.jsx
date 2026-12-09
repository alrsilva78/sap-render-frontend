// src/components/GraficoRegional.jsx - VERSÃO CORRIGIDA PARA RENDER
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  Tabs,
  Tab,
  CircularProgress,
  Alert,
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  alpha,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  BarChart as BarChartIcon,
  Map as MapIcon,
  ExpandMore as ExpandMoreIcon,
  LocationOn as LocationOnIcon,
  Category as CategoryIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import MapaRegionalGeoJSON from './MapaRegionalGeoJSON';

const theme = createTheme({
  palette: {
    primary: { main: "#1976D2", light: "#42A5F5", dark: "#1565C0" },
    secondary: { main: "#00A859", light: "#4CD98C", dark: "#008040" },
    warning: { main: "#FF9800", light: "#FFB74D", dark: "#F57C00" },
    info: { main: "#9C27B0", light: "#BA68C8", dark: "#7B1FA2" },
    error: { main: "#F44336", light: "#ff7961", dark: "#d32f2f" },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 700 },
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
    // Usa o mesmo domínio do frontend, mas com a porta/path da API
    // Assumindo que o backend está na mesma URL base
    return window.location.origin;
  }
  // Ambiente local
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8080';
  }
  // Outros ambientes
  return `https://${window.location.hostname}:8080`;
})();

console.log('🔧 API_BASE_URL configurada:', API_BASE_URL);

const dadosCache = {
  data: null,
  timestamp: null,
  timeout: 30000,
};

const CORES_TIPOS = {
  'iluminacao': '#FF6B6B',
  'iluminacao publica': '#FF6B6B',
  'iluminacao pública': '#FF6B6B',
  'asfalto': '#4ECDC4',
  'tapa_buraco': '#45B7D1',
  'tapa buraco': '#45B7D1',
  'coleta_lixo': '#96CEB4',
  'coleta de lixo': '#96CEB4',
  'saneamento': '#FFEAA7',
  'poda': '#9C27B0',
  'default': '#DFE6E9'
};

const getCorTipo = (tipo) => {
  const tipoLower = tipo?.toLowerCase() || '';
  for (const [key, color] of Object.entries(CORES_TIPOS)) {
    if (tipoLower.includes(key.toLowerCase()) || key.toLowerCase().includes(tipoLower)) {
      return color;
    }
  }
  return CORES_TIPOS.default;
};

const InitialLoading = () => (
  <Box sx={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100vh',
    background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
  }}>
    <CircularProgress sx={{ color: "#1976D2" }} />
  </Box>
);

const GraficoRegional = ({ onBack }) => {
  const [abaAtiva, setAbaAtiva] = useState(0);
  const [dados, setDados] = useState(() => {
    if (dadosCache.data && dadosCache.timestamp && (Date.now() - dadosCache.timestamp) < dadosCache.timeout) {
      console.log("📦 Carregando dados do cache");
      return dadosCache.data;
    }
    return null;
  });
  const [loading, setLoading] = useState(!dadosCache.data);
  const [error, setError] = useState(null);
  const [bairroExpandido, setBairroExpandido] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const isMounted = useRef(true);
  const loadingRef = useRef(false);
  const initialLoadDone = useRef(!!dadosCache.data);

  const getToken = useCallback(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.warn("⚠️ Nenhum token encontrado");
      return null;
    }
    return token;
  }, []);

  const handleSessionExpired = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('admin_cpf');
    localStorage.removeItem('admin_nome');
    alert('Sua sessão expirou. Por favor, faça login novamente.');
    window.location.href = '/login';
  }, []);

  const carregarDados = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && dadosCache.data && dadosCache.timestamp && (Date.now() - dadosCache.timestamp) < dadosCache.timeout) {
      console.log("📦 Usando dados em cache (idade: " + (Date.now() - dadosCache.timestamp) + "ms)");
      if (isMounted.current && !dados) {
        setDados(dadosCache.data);
        setLoading(false);
      }
      return;
    }

    if (loadingRef.current) {
      console.log("⏳ Já está carregando, ignorando...");
      return;
    }

    if (forceRefresh) {
      setRefreshing(true);
    } else if (!dados && !initialLoadDone.current) {
      setLoading(true);
    }
    
    loadingRef.current = true;
    setError(null);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // Aumentado para 15s
    
    try {
      const token = getToken();
      
      if (!token) {
        handleSessionExpired();
        return;
      }
      
      // 🔧 CORREÇÃO: URL correta para a API
      const url = `${API_BASE_URL}/api/dashboard/dados-regionais?_=${Date.now()}`;
      console.log(`📡 ${forceRefresh ? 'REFRESH' : 'LOAD'} ${url}`);
      
      const response = await fetch(url, { 
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: controller.signal,
        // 🔧 Importante para Render: permitir credenciais (se necessário)
        credentials: 'same-origin'
      });
      
      clearTimeout(timeoutId);
      
      if (response.status === 401 || response.status === 403) {
        console.error("❌ Token inválido ou expirado!");
        handleSessionExpired();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log("✅ Dados recebidos com sucesso!");
      
      dadosCache.data = data;
      dadosCache.timestamp = Date.now();
      
      if (isMounted.current) {
        setDados(data);
        setError(null);
        initialLoadDone.current = true;
      }
      
    } catch (err) {
      console.error("❌ Erro detalhado:", err);
      
      let mensagemErro = err.message;
      
      // 🔧 Mensagens mais amigáveis para erros comuns
      if (err.name === 'AbortError') {
        mensagemErro = "A requisição demorou muito. Verifique sua conexão com a internet ou tente novamente mais tarde.";
      } else if (err.message === 'Failed to fetch') {
        mensagemErro = "Não foi possível conectar ao servidor. Verifique se o backend está rodando ou tente novamente mais tarde.";
      }
      
      if (isMounted.current) {
        setError(mensagemErro);
      }
    } finally {
      loadingRef.current = false;
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [getToken, handleSessionExpired, dados]);

  useEffect(() => {
    isMounted.current = true;
    
    if (!dadosCache.data) {
      carregarDados();
    } else {
      setLoading(false);
    }
    
    return () => {
      isMounted.current = false;
    };
  }, [carregarDados]); // Adicionado carregarDados como dependência

  const handleRefresh = () => {
    console.log("🔄 Refresh manual");
    carregarDados(true);
  };

  const dadosGraficoBarras = useMemo(() => {
    if (!dados?.regioes) return [];
    return dados.regioes.map(regiao => ({
      nome: regiao.nome,
      'Total de Solicitações': regiao.total || 0,
      'Concluídos': regiao.concluidos || 0,
    }));
  }, [dados]);

  const dadosTabela = useMemo(() => {
    if (!dados?.regioes || !dados?.totalGeral) return [];
    return dados.regioes.map(regiao => ({
      nome: regiao.nome,
      total: regiao.total,
      concluidos: regiao.concluidos || 0,
      pendentes: regiao.pendentes || 0,
      percentualConclusao: regiao.percentualConclusao || 0,
      percentualDoTotal: ((regiao.total / dados.totalGeral) * 100).toFixed(1),
      tipos: regiao.tipos || {},
    }));
  }, [dados]);

  if (loading && !dados) {
    return <InitialLoading />;
  }

  if (error) {
    return (
      <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
        <Container sx={{ mt: 4 }}>
          <Alert 
            severity="error" 
            sx={{ mb: 2, borderRadius: 3 }}
            action={
              <Button color="inherit" size="small" onClick={handleRefresh} startIcon={<RefreshIcon />}>
                Tentar novamente
              </Button>
            }
          >
            <strong>Erro ao carregar dados:</strong> {error}
          </Alert>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4 }}>
            <Button 
              variant="contained" 
              onClick={handleRefresh} 
              startIcon={<RefreshIcon />}
              sx={{
                borderRadius: 2,
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                textTransform: "none",
              }}
            >
              Tentar novamente
            </Button>
            <Button 
              variant="outlined" 
              onClick={onBack}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                borderColor: "#1976D2",
                color: "#1976D2",
              }}
            >
              Voltar
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  if (!dados || !dados.regioes || dados.regioes.length === 0) {
    return (
      <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
        <Container sx={{ mt: 4 }}>
          <Alert 
            severity="info" 
            icon={<WarningIcon />}
            sx={{ borderRadius: 3 }}
            action={
              <Button color="inherit" size="small" onClick={handleRefresh} startIcon={<RefreshIcon />}>
                Atualizar
              </Button>
            }
          >
            <strong>Nenhuma solicitação encontrada.</strong> Não há dados para exibir no dashboard.
          </Alert>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Button 
              variant="outlined" 
              onClick={onBack}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                borderColor: "#1976D2",
                color: "#1976D2",
              }}
            >
              Voltar
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: '100vh', 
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
              Painel de controle
            </Button>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 700,
                background: "linear-gradient(135deg, #FF9800 0%, #FFB74D 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
                flex: 1,
              }}
            >
              📊 Dashboard Regional - Belford Roxo
            </Typography>
            <Button 
              variant="text" 
              size="small" 
              onClick={handleRefresh}
              startIcon={refreshing ? <CircularProgress size={20} sx={{ color: "#1976D2" }} /> : <RefreshIcon />}
              disabled={refreshing}
              sx={{
                color: "#1976D2",
                borderRadius: 2,
                textTransform: "none",
                "&:hover": {
                  backgroundColor: alpha("#1976D2", 0.08),
                },
              }}
            >
              {refreshing ? 'Atualizando...' : 'Atualizar'}
            </Button>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ py: 4 }}>
          {/* Cards de Resumo - mesmo conteúdo */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={3}>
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
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" fontWeight="bold">
                    {dados?.totalGeral?.toLocaleString() || 0}
                  </Typography>
                  <Typography sx={{ opacity: 0.9 }}>Total de Solicitações</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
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
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" fontWeight="bold">
                    {dados?.regioes?.length || 0}
                  </Typography>
                  <Typography sx={{ opacity: 0.9 }}>Bairros/Distritos</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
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
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" fontWeight="bold">
                    {dados?.regioes?.reduce((max, r) => Math.max(max, r.total), 0) || 0}
                  </Typography>
                  <Typography sx={{ opacity: 0.9 }}>Maior Demanda</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    ({dados?.regioes?.find(r => r.total === Math.max(...(dados?.regioes?.map(r => r.total) || [0])))?.nome || '-'})
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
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
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" fontWeight="bold">
                    {dados?.totalConcluidos?.toLocaleString() || 0}
                  </Typography>
                  <Typography sx={{ opacity: 0.9 }}>Total Concluídos</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    ({dados?.percentualGeralConclusao || 0}% do total)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Abas - mesmo conteúdo */}
          <Paper sx={{ 
            width: '100%', 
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
              <Tab icon={<BarChartIcon />} label="Gráfico de Barras" />
              <Tab icon={<CategoryIcon />} label="Detalhamento por Bairro" />
              <Tab icon={<MapIcon />} label="Mapa Regional" />
            </Tabs>
          </Paper>

          <Paper sx={{ 
            p: 3, 
            minHeight: 500, 
            borderRadius: 3,
            border: "1px solid rgba(21, 101, 192, 0.1)",
          }}>
            {/* GRÁFICO DE BARRAS */}
            {abaAtiva === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 700, color: "#0D47A1" }}>
                  📊 Total de Solicitações vs Concluídos por Bairro
                </Typography>
                {dadosGraficoBarras.length > 0 ? (
                  <ResponsiveContainer width="100%" height={500}>
                    <BarChart
                      data={dadosGraficoBarras}
                      margin={{ left: 20, right: 20, bottom: 120, top: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="nome" 
                        angle={-45} 
                        textAnchor="end" 
                        height={120} 
                        interval={0}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis label={{ value: 'Quantidade de Solicitações', angle: -90, position: 'insideLeft' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#000000', 
                          border: '2px solid #FF9800',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          color: 'white',
                        }}
                        itemStyle={{ color: 'white', fontSize: '13px' }}
                        labelStyle={{ color: '#FF9800', fontSize: '14px', fontWeight: 'bold' }}
                        formatter={(value, name) => [`${value} solicitações`, name]}
                      />
                      <Legend />
                      <Bar dataKey="Total de Solicitações" fill="#1976D2" />
                      <Bar dataKey="Concluídos" fill="#00A859" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Nenhum dado para exibir no gráfico.
                  </Alert>
                )}
              </Box>
            )}

            {/* TABELA DINÂMICA */}
            {abaAtiva === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 700, color: "#0D47A1" }}>
                  📋 Detalhamento de Solicitações por Bairro
                </Typography>
                
                {dadosTabela.length > 0 ? (
                  <>
                    <TableContainer component={Paper} sx={{ 
                      maxHeight: 500, 
                      borderRadius: 3,
                      overflow: "hidden",
                    }}>
                      <Table stickyHeader>
                        <TableHead sx={{ background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Bairro/Distrito</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0D47A1" }}>Total</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0D47A1" }}>Concluídos</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0D47A1" }}>Pendentes</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0D47A1" }}>% Conclusão</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 700, color: "#0D47A1" }}>% do Total</TableCell>
                            <TableCell sx={{ fontWeight: 700, color: "#0D47A1" }}>Tipos</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {dadosTabela.map((bairro, idx) => (
                            <TableRow 
                              key={idx} 
                              hover
                              sx={{
                                backgroundColor: idx % 2 === 0 ? "white" : alpha("#E3F2FD", 0.3),
                                "&:hover": {
                                  backgroundColor: alpha("#1976D2", 0.08),
                                },
                              }}
                            >
                              <TableCell component="th" scope="row">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <LocationOnIcon sx={{ color: '#FF9800', fontSize: 20 }} />
                                  <strong style={{ color: "#0D47A1" }}>{bairro.nome}</strong>
                                </Box>
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={bairro.total} 
                                  size="medium" 
                                  sx={{ 
                                    fontWeight: 'bold', 
                                    bgcolor: "#1976D2", 
                                    color: "white",
                                    borderRadius: 2,
                                  }} 
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={bairro.concluidos} 
                                  size="medium" 
                                  sx={{ 
                                    fontWeight: 'bold', 
                                    bgcolor: "#00A859", 
                                    color: "white",
                                    borderRadius: 2,
                                  }} 
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={bairro.pendentes} 
                                  size="medium" 
                                  sx={{ 
                                    fontWeight: 'bold', 
                                    bgcolor: "#FF9800", 
                                    color: "white",
                                    borderRadius: 2,
                                  }} 
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={`${bairro.percentualConclusao}%`} 
                                  color={bairro.percentualConclusao >= 70 ? 'success' : bairro.percentualConclusao >= 30 ? 'warning' : 'default'}
                                  variant={bairro.percentualConclusao >= 70 ? 'filled' : 'outlined'}
                                  size="medium"
                                  sx={{ borderRadius: 2, fontWeight: 'bold' }}
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={`${bairro.percentualDoTotal}%`} 
                                  variant="outlined" 
                                  size="medium"
                                  sx={{ borderRadius: 2 }}
                                />
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  {Object.entries(bairro.tipos).map(([tipo, qtd]) => (
                                    <Chip
                                      key={tipo}
                                      label={`${tipo}: ${qtd}`}
                                      size="small"
                                      sx={{ 
                                        bgcolor: getCorTipo(tipo), 
                                        color: '#333', 
                                        fontWeight: 'bold',
                                        borderRadius: 2,
                                      }}
                                    />
                                  ))}
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {/* Accordions com detalhes */}
                    <Box sx={{ mt: 4 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: "#0D47A1" }}>
                        📊 Detalhes por Tipo de Serviço (expandir cada bairro)
                      </Typography>
                      {dadosTabela.map((bairro, idx) => (
                        <Accordion 
                          key={idx}
                          expanded={bairroExpandido === bairro.nome}
                          onChange={() => setBairroExpandido(bairroExpandido === bairro.nome ? null : bairro.nome)}
                          sx={{ 
                            mb: 1, 
                            borderRadius: 2,
                            "&:before": { display: 'none' },
                            border: "1px solid rgba(21, 101, 192, 0.1)",
                          }}
                        >
                          <AccordionSummary 
                            expandIcon={<ExpandMoreIcon sx={{ color: "#1976D2" }} />}
                            sx={{ 
                              borderRadius: 2,
                              "&:hover": { bgcolor: alpha("#1976D2", 0.05) },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap' }}>
                              <LocationOnIcon sx={{ color: '#FF9800' }} />
                              <Typography sx={{ fontWeight: 'bold', color: "#0D47A1" }}>{bairro.nome}</Typography>
                              <Chip 
                                label={`Total: ${bairro.total}`} 
                                size="small" 
                                sx={{ bgcolor: "#1976D2", color: "white", borderRadius: 2 }}
                              />
                              <Chip 
                                label={`Concluídos: ${bairro.concluidos}`} 
                                size="small" 
                                sx={{ bgcolor: "#00A859", color: "white", borderRadius: 2 }}
                              />
                              <Chip 
                                label={`${bairro.percentualConclusao}% concluído`} 
                                size="small" 
                                variant="outlined"
                                sx={{ borderRadius: 2 }}
                              />
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Grid container spacing={2}>
                              {Object.entries(bairro.tipos).map(([tipo, qtd]) => (
                                <Grid item xs={12} sm={6} md={4} key={tipo}>
                                  <Paper sx={{ 
                                    p: 2, 
                                    textAlign: 'center', 
                                    bgcolor: alpha(getCorTipo(tipo), 0.2), 
                                    borderRadius: 3,
                                    border: `1px solid ${getCorTipo(tipo)}`,
                                  }}>
                                    <Typography variant="body2" color="textSecondary" gutterBottom>
                                      {tipo}
                                    </Typography>
                                    <Typography variant="h4" fontWeight="bold" color="#0D47A1">
                                      {qtd}
                                    </Typography>
                                    <Typography variant="caption" color="textSecondary">
                                      {((qtd / bairro.total) * 100).toFixed(1)}% do bairro
                                    </Typography>
                                  </Paper>
                                </Grid>
                              ))}
                              {Object.keys(bairro.tipos).length === 0 && (
                                <Grid item xs={12}>
                                  <Typography color="textSecondary" textAlign="center">
                                    Nenhuma solicitação registrada
                                  </Typography>
                                </Grid>
                              )}
                            </Grid>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </Box>
                  </>
                ) : (
                  <Alert severity="info" sx={{ borderRadius: 2 }}>
                    Nenhuma solicitação encontrada.
                  </Alert>
                )}
              </Box>
            )}

            {/* MAPA COM GEOJSON */}
            {abaAtiva === 2 && (
              <Box>
                <MapaRegionalGeoJSON 
                  dados={dados}
                  onBairroClick={(bairro) => {
                    console.log('Bairro selecionado no mapa:', bairro);
                    if (bairro) {
                      const bairroNaTabela = dadosTabela.find(b => b.nome === bairro);
                      if (bairroNaTabela) {
                        setBairroExpandido(bairro);
                        setAbaAtiva(1);
                      }
                    }
                  }}
                />
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default GraficoRegional;