// src/components/ProtocoloDetalheAdmin.jsx - VERSÃO ESTILIZADA COM PADRÃO LOGIN
import React, { useEffect, useState, useCallback } from "react";
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Chip,
  Grid,
  useMediaQuery,
  ThemeProvider,
  createTheme,
  Alert,
  Drawer,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  alpha,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  LocationOn as LocationOnIcon,
  Description as DescriptionIcon,
  Assignment as AssignmentIcon,
  Schedule as ScheduleIcon,
  Label as LabelIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Close as CloseIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Image as ImageIcon,
  ZoomIn as ZoomInIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Download as DownloadImageIcon,
} from "@mui/icons-material";

const getApiUrl = () => {
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://${window.location.hostname}`;  // URL dinâmica
  }
  return 'http://localhost:8080';
};

const API_BASE_URL = getApiUrl();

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

const authFetch = async (url, options = {}) => {
  const token = getValidToken();
  
  if (!token) {
    throw new Error("Token de autenticação não disponível. Faça login novamente.");
  }
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    'Authorization': `Bearer ${token}`,
  };
  
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  if (response.status === 401) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('adminData');
    window.location.href = '/';
    throw new Error("Sessão expirada. Redirecionando para login...");
  }
  
  return response;
};

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976D2",
      light: "#42A5F5",
      dark: "#1565C0",
    },
    secondary: {
      main: "#00A859",
      light: "#4CD98C",
      dark: "#008040",
    },
    error: {
      main: "#f44336",
      light: "#ff7961",
      dark: "#d32f2f",
    },
    background: {
      default: "#F5F7FA",
      paper: "#FFFFFF",
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 700,
      color: "#0D47A1",
    },
    h6: {
      fontWeight: 600,
      color: "#1A2C3E",
    },
    body1: {
      color: "#4A5568",
    },
  },
  shape: {
    borderRadius: 12,
  },
});

const statusOptions = [
  { value: "Aberto", label: "Aberto", color: "warning" },
  { value: "Em Análise", label: "Em Análise", color: "info" },
  { value: "Em Andamento", label: "Em Andamento", color: "info" },
  { value: "Atendida", label: "Atendida", color: "success" },
  { value: "Concluído", label: "Concluído", color: "success" },
  { value: "Cancelado", label: "Cancelado", color: "error" },
];

const statusConfig = {
  Aberto: { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  "Em aberto": { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  aberto: { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  "Em Análise": { color: "info", icon: <InfoIcon />, label: "Em Análise" },
  "Em Andamento": { color: "info", icon: <CircularProgress size={16} />, label: "Em Andamento" },
  Atendida: { color: "success", icon: <CheckCircleIcon />, label: "Atendida" },
  Concluído: { color: "success", icon: <CheckCircleIcon />, label: "Concluído" },
  concluído: { color: "success", icon: <CheckCircleIcon />, label: "Concluído" },
  Cancelado: { color: "error", icon: <ErrorIcon />, label: "Cancelado" },
  cancelado: { color: "error", icon: <ErrorIcon />, label: "Cancelado" },
};

const tipoIcon = {
  iluminacao: "💡",
  poda: "🌳",
  tapa_buraco: "🕳️",
  asfalto: "🛣️",
  coleta_lixo: "🗑️",
  saneamento: "🚰",
};

const tipoLabel = {
  iluminacao: "Iluminação pública",
  poda: "Poda de árvore",
  tapa_buraco: "Tapa buraco",
  asfalto: "Asfalto",
  coleta_lixo: "Coleta de lixo",
  saneamento: "Saneamento",
};

function ProtocoloDetalheAdmin({ protocolo, onBack }) {
  const [solicitacao, setSolicitacao] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);
  const [historicoDrawerOpen, setHistoricoDrawerOpen] = useState(false);
  const [editando, setEditando] = useState(false);
  const [novoStatus, setNovoStatus] = useState("");
  const [comentarioResp, setComentarioResp] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  
  const [imagens, setImagens] = useState([]);
  const [loadingImagens, setLoadingImagens] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [excluirDialogOpen, setExcluirDialogOpen] = useState(false);
  const [imagemParaExcluir, setImagemParaExcluir] = useState(null);
  
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const carregarHistorico = useCallback(async (protocoloNumero) => {
    setLoadingHistorico(true);
    try {
      const url = `${API_BASE_URL}/home/solicitacoes/historico/${protocoloNumero}`;
      console.log("Carregando histórico:", url);
      
      const response = await authFetch(url, { method: "GET" });

      if (response.ok) {
        const data = await response.json();
        console.log("Histórico carregado:", data.length);
        setHistorico(data);
      } else {
        console.warn("Erro ao carregar histórico:", response.status);
        setHistorico([]);
      }
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
      setHistorico([]);
    } finally {
      setLoadingHistorico(false);
    }
  }, []);

  const carregarImagens = useCallback(async (protocoloNumero) => {
    setLoadingImagens(true);
    try {
      const url = `${API_BASE_URL}/home/solicitacoes/imagens/${protocoloNumero}`;
      console.log("Carregando imagens:", url);
      
      const token = getValidToken();
      if (!token) throw new Error("Token não disponível");
      
      const response = await fetch(url, {
        method: "GET",
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Imagens carregadas:", data);
        setImagens(data);
      } else if (response.status === 404) {
        console.log("Nenhuma imagem encontrada");
        setImagens([]);
      } else {
        console.warn("Erro ao carregar imagens:", response.status);
        setImagens([]);
      }
    } catch (err) {
      console.error("Erro ao carregar imagens:", err);
      setImagens([]);
    } finally {
      setLoadingImagens(false);
    }
  }, []);

  const baixarImagem = async (imagem) => {
    try {
      const token = getValidToken();
      if (!token) throw new Error("Token não disponível");
      
      const url = `${API_BASE_URL}/home/solicitacoes/imagem/${solicitacao?.protocolo}/${imagem.id}`;
      console.log("Baixando imagem:", url);
      
      const response = await fetch(url, {
        method: "GET",
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (!response.ok) throw new Error("Erro ao baixar imagem");
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = imagem.nome || `imagem_${imagem.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
      
      setSnackbarMessage("Imagem baixada com sucesso!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Erro ao baixar imagem:", error);
      setSnackbarMessage("Erro ao baixar imagem: " + error.message);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
  };

  const excluirImagem = async () => {
    if (!imagemParaExcluir) return;
    
    try {
      setSnackbarMessage("Exclusão de imagem não disponível no backend atualmente");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
    } finally {
      setExcluirDialogOpen(false);
      setImagemParaExcluir(null);
    }
  };

  const obterUrlImagem = (imagem) => {
    return `${API_BASE_URL}/home/solicitacoes/imagem/${solicitacao?.protocolo}/${imagem.id}`;
  };

  const fetchDetalhes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const protocoloValue = typeof protocolo === "object" ? protocolo.protocolo : protocolo;

      if (!protocoloValue) throw new Error("Protocolo não informado");

      const url = `${API_BASE_URL}/home/solicitacoes/protocolo/${protocoloValue}`;
      console.log("Buscando detalhes em:", url);
      
      const response = await authFetch(url, { method: "GET" });

      if (!response.ok) {
        if (response.status === 401) throw new Error("Não autorizado. Faça login novamente.");
        if (response.status === 403) throw new Error("Acesso negado.");
        if (response.status === 404) throw new Error("Solicitação não encontrada");
        if (response.status === 500) throw new Error("Erro no servidor.");
        throw new Error(`Erro ${response.status}: Falha ao carregar detalhes`);
      }

      const data = await response.json();

      if (!data) throw new Error("Dados da solicitação não encontrados");

      console.log("Detalhes carregados com sucesso");
      setSolicitacao(data);
      setNovoStatus(data.status);
      setComentarioResp(data.comentarioResp || "");

      if (data.protocolo) {
        await Promise.all([
          carregarHistorico(data.protocolo),
          carregarImagens(data.protocolo)
        ]);
      }
    } catch (error) {
      console.error("Erro ao carregar detalhes:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [protocolo, carregarHistorico, carregarImagens]);

  useEffect(() => {
    if (protocolo) {
      fetchDetalhes();
    } else {
      setError("Nenhum protocolo informado");
      setLoading(false);
    }
  }, [protocolo, fetchDetalhes]);

  const handleAtualizarStatus = async () => {
    if (!solicitacao) return;
    
    setSalvando(true);
    try {
      const url = `${API_BASE_URL}/home/solicitacoes/atualizar`;
      console.log("Atualizando status:", url);
      
      const response = await authFetch(url, {
        method: "PUT",
        body: JSON.stringify({
          id: solicitacao.id,
          protocolo: solicitacao.protocolo,
          status: novoStatus,
          comentarioResp: comentarioResp,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Erro ao atualizar status");
      }

      await response.json();
      
      setSolicitacao({
        ...solicitacao,
        status: novoStatus,
        comentarioResp: comentarioResp,
      });
      
      if (solicitacao.protocolo) {
        await carregarHistorico(solicitacao.protocolo);
      }
      
      setEditando(false);
      
      setSnackbarMessage("Status atualizado com sucesso!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Erro ao atualizar:", error);
      setSnackbarMessage("Erro ao atualizar status: " + error.message);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setSalvando(false);
    }
  };

  const handleVoltar = () => onBack && onBack();
  const handleTentarNovamente = () => fetchDetalhes();
  const handleAbrirHistoricoDrawer = () => setHistoricoDrawerOpen(true);
  const handleFecharHistoricoDrawer = () => setHistoricoDrawerOpen(false);
  const handleComentarioChange = (e) => {
    const value = e.target.value;
    if (value.length <= 250) setComentarioResp(value);
  };
  const handleCloseSnackbar = () => setSnackbarOpen(false);
  const abrirPreview = (url) => {
    setPreviewUrl(url);
    setPreviewOpen(true);
  };
  const fecharPreview = () => {
    setPreviewOpen(false);
    setPreviewUrl("");
  };
  const confirmarExcluirImagem = (imagem) => {
    setImagemParaExcluir(imagem);
    setExcluirDialogOpen(true);
  };

  const getStatusChip = (status) => {
    const statusNormalizado = String(status || "").toLowerCase().trim();
    let config = null;

    for (const [key, value] of Object.entries(statusConfig)) {
      if (key.toLowerCase() === statusNormalizado) {
        config = value;
        break;
      }
    }

    if (!config) {
      config = { color: "default", icon: <LabelIcon />, label: status || "Desconhecido" };
    }

    return (
      <Chip
        icon={config.icon}
        label={config.label}
        color={config.color}
        size={isMobile ? "small" : "medium"}
        sx={{ fontWeight: 500 }}
      />
    );
  };

  const formatarData = (dataHora) => {
    if (!dataHora) return "-";
    try {
      return new Date(dataHora).toLocaleString("pt-BR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    } catch {
      return dataHora;
    }
  };

  const formatarDataHistorico = (dataHora) => formatarData(dataHora);

  const getStatusColorHistorico = (status) => {
    const statusNormalizado = String(status || "").toLowerCase().trim();
    switch (statusNormalizado) {
      case "aberto": return "#1976D2";
      case "em análise": case "em andamento": return "#FF9800";
      case "atendida": case "concluído": return "#4CAF50";
      case "cancelada": case "cancelado": return "#f44336";
      default: return "#9e9e9e";
    }
  };

  const getStatusIconHistorico = (status) => {
    const statusNormalizado = String(status || "").toLowerCase().trim();
    switch (statusNormalizado) {
      case "aberto": return <InfoIcon fontSize="small" sx={{ color: "#1976D2" }} />;
      case "em análise": case "em andamento": return <ScheduleIcon fontSize="small" sx={{ color: "#FF9800" }} />;
      case "atendida": case "concluído": return <CheckCircleIcon fontSize="small" sx={{ color: "#4CAF50" }} />;
      case "cancelada": case "cancelado": return <WarningIcon fontSize="small" sx={{ color: "#f44336" }} />;
      default: return <InfoIcon fontSize="small" />;
    }
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <Box sx={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center", 
          minHeight: "400px", 
          p: 3,
          background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        }}>
          <CircularProgress sx={{ color: "#1976D2" }} size={50} />
          <Typography sx={{ mt: 2, color: "#1565C0", fontWeight: 500 }}>
            Carregando detalhes da solicitação...
          </Typography>
        </Box>
      </ThemeProvider>
    );
  }

  if (error) {
    return (
      <ThemeProvider theme={theme}>
        <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper sx={{ 
              p: 4, 
              textAlign: "center", 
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
                background: "linear-gradient(90deg, #f44336 0%, #ff7961 100%)",
              },
            }}>
              <ErrorIcon sx={{ fontSize: 60, color: "error.main", mb: 2 }} />
              <Typography variant="h6" color="error" gutterBottom sx={{ fontWeight: 700 }}>
                Erro ao carregar solicitação
              </Typography>
              <Typography color="textSecondary" sx={{ mb: 3 }}>{error}</Typography>
              <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
                <Button 
                  onClick={handleTentarNovamente} 
                  variant="contained" 
                  startIcon={<RefreshIcon />}
                  sx={{
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    textTransform: "none",
                    "&:hover": {
                      background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                    },
                  }}
                >
                  Tentar Novamente
                </Button>
                <Button 
                  onClick={handleVoltar} 
                  variant="outlined" 
                  startIcon={<ArrowBackIcon />}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    borderColor: "#1976D2",
                    color: "#1976D2",
                  }}
                >
                  Voltar para Consulta
                </Button>
              </Box>
            </Paper>
          </Container>
        </Box>
      </ThemeProvider>
    );
  }

  if (!solicitacao) {
    return (
      <ThemeProvider theme={theme}>
        <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)" }}>
          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper sx={{ 
              p: 4, 
              textAlign: "center", 
              borderRadius: 3,
              border: "1px solid rgba(21, 101, 192, 0.1)",
            }}>
              <ErrorIcon sx={{ fontSize: 60, color: "warning.main", mb: 2 }} />
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                Solicitação não encontrada
              </Typography>
              <Typography color="textSecondary" sx={{ mb: 3 }}>
                Não foi possível encontrar os detalhes desta solicitação.
              </Typography>
              <Button 
                onClick={handleVoltar} 
                variant="contained" 
                startIcon={<ArrowBackIcon />}
                sx={{
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  textTransform: "none",
                }}
              >
                Voltar para Consulta
              </Button>
            </Paper>
          </Container>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Dialog 
        open={previewOpen} 
        onClose={fecharPreview} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
          color: "white",
        }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Visualização da imagem</Typography>
          <IconButton onClick={fecharPreview} sx={{ color: "white" }}>
            <CancelIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          <Box sx={{ textAlign: "center" }}>
            <img 
              src={previewUrl} 
              alt="Pré-visualização" 
              style={{ maxWidth: "100%", maxHeight: "70vh", objectFit: "contain", borderRadius: 8 }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f0f0f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999' font-size='16'%3EImagem não disponível%3C/text%3E%3C/svg%3E";
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog 
        open={excluirDialogOpen} 
        onClose={() => setExcluirDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningIcon color="error" />
          <Typography variant="h6" fontWeight={700}>Confirmar exclusão</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja excluir esta imagem? Esta ação não pode ser desfeita.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluirDialogOpen(false)} sx={{ borderRadius: 2 }}>Cancelar</Button>
          <Button onClick={excluirImagem} color="error" variant="contained" sx={{ borderRadius: 2 }}>Excluir</Button>
        </DialogActions>
      </Dialog>

      <Box sx={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)", 
        py: { xs: 2, sm: 4 } 
      }}>
        <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2 } }}>
          <Box sx={{ mb: 3, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
            <Button 
              onClick={handleVoltar} 
              startIcon={<ArrowBackIcon />} 
              size={isMobile ? "small" : "medium"} 
              sx={{ 
                color: "#1565C0",
                backgroundColor: alpha("#fff", 0.9),
                px: 2,
                py: 0.75,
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
              Voltar para Consulta
            </Button>
          </Box>

          <Paper elevation={3} sx={{ 
            borderRadius: 3, 
            overflow: "hidden",
            border: "1px solid rgba(21, 101, 192, 0.1)",
          }}>
            <Box sx={{ 
              background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)", 
              color: "white", 
              p: { xs: 2, sm: 3 } 
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: "1rem", sm: "1.25rem" }, opacity: 0.9 }}>
                Detalhes da Solicitação - Modo Admin
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, mt: 1, fontSize: { xs: "1.5rem", sm: "2rem" }, wordBreak: "break-word" }}>
                Protocolo: {solicitacao.protocolo}
              </Typography>
            </Box>

            <Box sx={{ p: { xs: 2, sm: 3 } }}>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <ScheduleIcon sx={{ color: "#1976D2" }} />
                    <Typography variant="body2" color="textSecondary">Data/Hora:</Typography>
                    <Typography variant="body2" fontWeight={500}>{formatarData(solicitacao.dataHora)}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: { xs: "flex-start", sm: "flex-end" }, gap: 1, flexWrap: "wrap" }}>
                    <LabelIcon sx={{ color: "#1976D2" }} />
                    <Typography variant="body2" color="textSecondary">Status:</Typography>
                    {getStatusChip(solicitacao.status)}
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Card elevation={0} sx={{ 
                mb: 3, 
                background: alpha("#E3F2FD", 0.5), 
                borderRadius: 2, 
                border: "1px solid rgba(25, 118, 210, 0.1)" 
              }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ color: "#1976D2", fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }} gutterBottom>
                    <AssignmentIcon fontSize="small" /> Tipo de Solicitação
                  </Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {tipoIcon[solicitacao.tipo] || "📋"} {tipoLabel[solicitacao.tipo] || solicitacao.tipo}
                  </Typography>
                </CardContent>
              </Card>

              {(imagens.length > 0 || loadingImagens) && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1", display: "flex", alignItems: "center", gap: 1 }}>
                    <ImageIcon fontSize="small" /> Imagens Anexadas ({imagens.length})
                  </Typography>

                  {loadingImagens ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                      <CircularProgress size={30} sx={{ color: "#1976D2" }} />
                    </Box>
                  ) : (
                    <ImageList sx={{ mb: 3, gridTemplateColumns: { xs: "repeat(2, 1fr) !important", sm: "repeat(3, 1fr) !important", md: "repeat(4, 1fr) !important" } }} gap={8}>
                      {imagens.map((imagem, index) => {
                        const imageUrl = obterUrlImagem(imagem);
                        return (
                          <ImageListItem key={imagem.id || index} sx={{ position: "relative" }}>
                            <img
                              src={imageUrl}
                              alt={`Imagem ${index + 1}`}
                              loading="lazy"
                              style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, cursor: "pointer" }}
                              onClick={() => abrirPreview(imageUrl)}
                            />
                            <ImageListItemBar
                              title={`Imagem ${index + 1}`}
                              subtitle={imagem.nome}
                              actionIcon={
                                <Box sx={{ display: "flex", gap: 0.5 }}>
                                  <IconButton 
                                    sx={{ color: "white", "&:hover": { transform: "scale(1.1)" } }} 
                                    onClick={() => baixarImagem(imagem)} 
                                    title="Baixar imagem"
                                  >
                                    <DownloadImageIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton 
                                    sx={{ color: "white", "&:hover": { transform: "scale(1.1)" } }} 
                                    onClick={() => confirmarExcluirImagem(imagem)} 
                                    title="Excluir imagem"
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton 
                                    sx={{ color: "white", "&:hover": { transform: "scale(1.1)" } }} 
                                    onClick={() => abrirPreview(imageUrl)} 
                                    title="Ampliar imagem"
                                  >
                                    <ZoomInIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                              }
                              sx={{ 
                                borderBottomLeftRadius: "8px", 
                                borderBottomRightRadius: "8px",
                                background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.3))",
                              }}
                            />
                          </ImageListItem>
                        );
                      })}
                    </ImageList>
                  )}
                </>
              )}

              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1", display: "flex", alignItems: "center", gap: 1 }}>
                <PersonIcon fontSize="small" /> Dados Pessoais
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <PersonIcon sx={{ color: "#1976D2" }} fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Nome:</Typography>
                    <Typography variant="body2" fontWeight={500}>{solicitacao.nome}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <EmailIcon sx={{ color: "#1976D2" }} fontSize="small" />
                    <Typography variant="body2" color="textSecondary">E-mail:</Typography>
                    <Typography variant="body2" fontWeight={500} sx={{ wordBreak: "break-all" }}>{solicitacao.email}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <PhoneIcon sx={{ color: "#1976D2" }} fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Telefone:</Typography>
                    <Typography variant="body2" fontWeight={500}>{solicitacao.telefone}</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1", display: "flex", alignItems: "center", gap: 1 }}>
                <HomeIcon fontSize="small" /> Endereço
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <LocationOnIcon sx={{ color: "#1976D2" }} fontSize="small" />
                    <Typography variant="body2" color="textSecondary">Endereço:</Typography>
                    <Typography variant="body2" fontWeight={500}>{solicitacao.endereco}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Bairro:</Typography>
                  <Typography variant="body2" fontWeight={500}>{solicitacao.bairro || "-"}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">Município / CEP:</Typography>
                  <Typography variant="body2" fontWeight={500}>{solicitacao.municipio || "-"} / {solicitacao.cep || "-"}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700, color: "#0D47A1", display: "flex", alignItems: "center", gap: 1 }}>
                <DescriptionIcon fontSize="small" /> Comentários
              </Typography>

              <Card elevation={0} sx={{ 
                mb: 2, 
                background: alpha("#E3F2FD", 0.3), 
                borderRadius: 2, 
                border: "1px solid rgba(25, 118, 210, 0.1)" 
              }}>
                <CardContent>
                  <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                    Comentário do Usuário:
                  </Typography>
                  <Typography variant="body2">{solicitacao.comentarioUsuario || "Nenhum comentário"}</Typography>
                </CardContent>
              </Card>

              <Card elevation={0} sx={{ 
                bgcolor: editando ? alpha("#FF9800", 0.08) : alpha("#4CAF50", 0.08), 
                borderRadius: 2, 
                border: editando ? "1px solid #FF9800" : "1px solid #4CAF50",
                position: "relative",
                overflow: "hidden",
                "&::before": editando ? {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: "linear-gradient(90deg, #FF9800 0%, #FFB74D 100%)",
                } : {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: "linear-gradient(90deg, #4CAF50 0%, #81C784 100%)",
                },
              }}>
                <CardContent>
                  <Typography variant="subtitle2" color={editando ? "warning.main" : "success.main"} gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {editando ? <EditIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                    {editando ? "Editar Resposta da Prefeitura:" : "Resposta da Prefeitura:"}
                  </Typography>
                  
                  {editando ? (
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      variant="outlined"
                      placeholder="Digite sua resposta para o solicitante (máximo 250 caracteres)..."
                      value={comentarioResp}
                      onChange={handleComentarioChange}
                      sx={{ 
                        mt: 1,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          backgroundColor: "#FAFAFA",
                          "&:hover fieldset": { borderColor: "#1976D2" },
                        },
                      }}
                      error={comentarioResp.length === 250}
                      helperText={`${comentarioResp.length}/250 caracteres`}
                      inputProps={{ maxLength: 250 }}
                    />
                  ) : (
                    <Typography variant="body2">
                      {solicitacao.comentarioResp || "Nenhuma resposta registrada ainda"}
                    </Typography>
                  )}
                </CardContent>
              </Card>

              <Box sx={{ mt: 2, mb: 3, display: "flex", justifyContent: "flex-end", gap: 2 }}>
                {!editando && (
                  <Button 
                    onClick={() => { setEditando(true); setNovoStatus(solicitacao.status); setComentarioResp(solicitacao.comentarioResp || ""); }} 
                    variant="contained" 
                    startIcon={<EditIcon />} 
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
                    Editar Resposta e Status
                  </Button>
                )}
                
                {editando && (
                  <>
                    <Button 
                      onClick={() => { setEditando(false); setNovoStatus(solicitacao.status); setComentarioResp(solicitacao.comentarioResp || ""); }} 
                      variant="outlined" 
                      size={isMobile ? "small" : "medium"} 
                      disabled={salvando}
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        borderColor: "#1976D2",
                        color: "#1976D2",
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleAtualizarStatus} 
                      variant="contained" 
                      startIcon={salvando ? <CircularProgress size={20} sx={{ color: "white" }} /> : <SaveIcon />} 
                      size={isMobile ? "small" : "medium"} 
                      disabled={salvando} 
                      sx={{ 
                        bgcolor: "#4CAF50", 
                        borderRadius: 2,
                        textTransform: "none",
                        "&:hover": { 
                          bgcolor: "#45a049",
                          transform: "translateY(-1px)",
                        },
                        transition: "all 0.3s ease",
                      }}
                    >
                      {salvando ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                  </>
                )}
              </Box>

              {editando && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: "#0D47A1", fontWeight: 600 }}>
                    Alterar Status da Solicitação:
                  </Typography>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: "#1976D2" }}>Status</InputLabel>
                    <Select 
                      value={novoStatus} 
                      onChange={(e) => setNovoStatus(e.target.value)} 
                      label="Status"
                      sx={{ borderRadius: 2 }}
                    >
                      {statusOptions.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          <Chip label={opt.label} color={opt.color} size="small" sx={{ fontWeight: 500 }} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0D47A1", display: "flex", alignItems: "center", gap: 1 }}>
                    <HistoryIcon fontSize="small" /> Histórico da Solicitação
                  </Typography>
                  {historico.length > 0 && (
                    <Button 
                      size="small" 
                      onClick={handleAbrirHistoricoDrawer} 
                      endIcon={<HistoryIcon />}
                      sx={{ color: "#1976D2", borderRadius: 2 }}
                    >
                      Ver histórico completo ({historico.length})
                    </Button>
                  )}
                </Box>

                {loadingHistorico ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                    <CircularProgress size={30} sx={{ color: "#1976D2" }} />
                  </Box>
                ) : historico.length > 0 ? (
                  <Box sx={{ maxHeight: "300px", overflow: "auto" }}>
                    {historico.slice(0, 3).map((item, index) => (
                      <Box key={item.id || index} sx={{ mb: 1.5 }}>
                        <Box sx={{ 
                          display: "flex", 
                          gap: 2, 
                          p: 1.5, 
                          bgcolor: index === 0 ? alpha("#1976D2", 0.08) : index % 2 === 0 ? "#fafafa" : "white", 
                          borderRadius: 2, 
                          borderLeft: `3px solid ${getStatusColorHistorico(item.status)}` 
                        }}>
                          <Box sx={{ minWidth: "140px" }}>
                            <Typography variant="caption" fontWeight={500}>
                              {formatarDataHistorico(item.dataHora)}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                              {getStatusIconHistorico(item.status)}
                              <Typography variant="body2" fontWeight={600}>{item.status}</Typography>
                            </Box>
                            {item.observacao && <Typography variant="caption" color="textSecondary">{item.observacao}</Typography>}
                          </Box>
                        </Box>
                        {index < Math.min(historico.length, 3) - 1 && <Divider sx={{ my: 1 }} />}
                      </Box>
                    ))}
                    {historico.length > 3 && (
                      <Box sx={{ textAlign: "center", mt: 2 }}>
                        <Button size="small" onClick={handleAbrirHistoricoDrawer} sx={{ color: "#1976D2" }}>
                          + Ver mais {historico.length - 3} alterações
                        </Button>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: "center", py: 3, bgcolor: "#f5f5f5", borderRadius: 2 }}>
                    <Typography variant="body2" color="textSecondary">
                      Nenhum histórico de alterações encontrado
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>

      <Snackbar 
        open={snackbarOpen} 
        autoHideDuration={4000} 
        onClose={handleCloseSnackbar} 
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbarSeverity} 
          variant="filled" 
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      <Drawer 
        anchor="bottom" 
        open={historicoDrawerOpen} 
        onClose={handleFecharHistoricoDrawer} 
        sx={{ 
          "& .MuiDrawer-paper": { 
            height: "auto", 
            maxHeight: "80vh", 
            borderTopLeftRadius: 16, 
            borderTopRightRadius: 16 
          } 
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <HistoryIcon sx={{ color: "#1976D2" }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#0D47A1" }}>
                Histórico Completo - Protocolo {solicitacao?.protocolo}
              </Typography>
            </Box>
            <IconButton onClick={handleFecharHistoricoDrawer} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 2 }} />

          {loadingHistorico ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress sx={{ color: "#1976D2" }} />
            </Box>
          ) : historico.length > 0 ? (
            <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
              {historico.map((item, index) => (
                <Box key={item.id || index} sx={{ mb: 2 }}>
                  <Box sx={{ 
                    display: "flex", 
                    gap: 2, 
                    p: 2, 
                    bgcolor: index === 0 ? alpha("#1976D2", 0.08) : index % 2 === 0 ? "#fafafa" : "white", 
                    borderRadius: 2, 
                    borderLeft: `4px solid ${getStatusColorHistorico(item.status)}` 
                  }}>
                    <Box sx={{ minWidth: "150px" }}>
                      <Typography variant="body2" fontWeight={500}>
                        {formatarDataHistorico(item.dataHora)}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        {getStatusIconHistorico(item.status)}
                        <Typography variant="body2" fontWeight={600}>{item.status}</Typography>
                      </Box>
                      {item.observacao && <Typography variant="body2" color="textSecondary">{item.observacao}</Typography>}
                    </Box>
                  </Box>
                  {index < historico.length - 1 && <Divider sx={{ my: 1 }} />}
                </Box>
              ))}
            </Box>
          ) : (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography color="textSecondary">Nenhum histórico de alterações encontrado</Typography>
            </Box>
          )}
        </Box>
      </Drawer>
    </ThemeProvider>
  );
}

export default ProtocoloDetalheAdmin;