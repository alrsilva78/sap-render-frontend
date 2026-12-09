
// src/components/ProtocoloDetalhe.jsx - VERSÃO ESTILIZADA COM PADRÃO LOGIN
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Snackbar,
  TextField,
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
  Image as ImageIcon,
  ZoomIn as ZoomInIcon,
  Cancel as CancelIcon,
  Delete as DeleteIcon,
  Download as DownloadImageIcon,
  Star as StarIcon,
} from "@mui/icons-material";

const getApiUrl = () => {
  if (
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return `https://${window.location.hostname}`;
  }

  return "http://localhost:8080";
};

const API_BASE_URL = getApiUrl();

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

const statusConfig = {
  Aberto: { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  "Em aberto": { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  aberto: { color: "warning", icon: <ScheduleIcon />, label: "Aberto" },
  Concluído: {
    color: "success",
    icon: <CheckCircleIcon />,
    label: "Concluído",
  },
  concluído: {
    color: "success",
    icon: <CheckCircleIcon />,
    label: "Concluído",
  },
  "Em Andamento": {
    color: "info",
    icon: <CircularProgress size={16} />,
    label: "Em Andamento",
  },
  "em andamento": {
    color: "info",
    icon: <CircularProgress size={16} />,
    label: "Em Andamento",
  },
  Cancelado: { color: "error", icon: <ErrorIcon />, label: "Cancelado" },
  cancelado: { color: "error", icon: <ErrorIcon />, label: "Cancelado" },
  Pendente: { color: "warning", icon: <ScheduleIcon />, label: "Pendente" },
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

// Normaliza o status para comparar corretamente, com ou sem acento.
const normalizarStatus = (status) => {
  return String(status || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
};

// Verifica se a solicitação está concluída.
const verificarStatusConcluido = (status) => {
  const statusNormalizado = normalizarStatus(status);

  return [
    "concluido",
    "atendida",
    "finalizado",
    "finalizada",
  ].includes(statusNormalizado);
};

function ProtocoloDetalhe({ protocolo, onBack }) {
  const [solicitacao, setSolicitacao] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [historico, setHistorico] = useState([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);
  const [historicoDrawerOpen, setHistoricoDrawerOpen] = useState(false);

  const [imagens, setImagens] = useState([]);
  const [loadingImagens, setLoadingImagens] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const [excluirDialogOpen, setExcluirDialogOpen] = useState(false);
  const [imagemParaExcluir, setImagemParaExcluir] = useState(null);

  const [avaliacao, setAvaliacao] = useState({
    nota: 0,
    comentario: "",
    jaAvaliou: false,
    loading: false,
  });

  const [hoverAvaliacao, setHoverAvaliacao] = useState(0);
  const [avaliacaoDialogOpen, setAvaliacaoDialogOpen] = useState(false);

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const carregarHistorico = useCallback(async (protocoloNumero) => {
    setLoadingHistorico(true);

    try {
      const url = `${API_BASE_URL}/home/solicitacoes/historico/${protocoloNumero}`;

      console.log("Carregando histórico de:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();

        console.log("Histórico carregado:", data.length);

        setHistorico(data);
      } else if (response.status === 401 || response.status === 403) {
        console.warn("Acesso negado ao histórico:", response.status);
        setHistorico([]);
      } else {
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

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();

        console.log("Imagens carregadas:", data);

        setImagens(data);
      } else if (response.status === 404) {
        console.log("Nenhuma imagem encontrada para este protocolo");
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

  const carregarAvaliacaoExistente = useCallback(async (protocoloNumero) => {
    try {
      const url = `${API_BASE_URL}/home/solicitacoes/avaliacao/${protocoloNumero}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();

        if (data.existe !== false && data.nota) {
          setAvaliacao((prev) => ({
            ...prev,
            nota: data.nota,
            comentario: data.comentario || "",
            jaAvaliou: true,
          }));
        } else {
          setAvaliacao((prev) => ({
            ...prev,
            jaAvaliou: false,
          }));
        }
      }
    } catch (err) {
      console.error("Erro ao carregar avaliação:", err);
    }
  }, []);

  const salvarAvaliacao = async () => {
    if (avaliacao.nota === 0) {
      setSnackbarMessage("Por favor, selecione uma nota antes de avaliar.");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);

      return false;
    }

    setAvaliacao((prev) => ({ ...prev, loading: true }));

    try {
      const url = `${API_BASE_URL}/home/solicitacoes/avaliacao/${solicitacao?.protocolo}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nota: avaliacao.nota,
          comentario: avaliacao.comentario || "",
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSnackbarMessage(data.message || "Avaliação salva com sucesso!");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);

        setAvaliacao((prev) => ({
          ...prev,
          jaAvaliou: true,
        }));

        return true;
      }

      throw new Error(data.error || "Erro ao salvar avaliação");
    } catch (error) {
      console.error("Erro ao salvar avaliação:", error);

      setSnackbarMessage("Erro ao salvar avaliação: " + error.message);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);

      return false;
    } finally {
      setAvaliacao((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleNotaChange = (nota) => {
    if (!avaliacao.jaAvaliou) {
      setAvaliacao((prev) => ({ ...prev, nota }));
    }
  };

  const handleComentarioChange = (e) => {
    if (!avaliacao.jaAvaliou) {
      setAvaliacao((prev) => ({
        ...prev,
        comentario: e.target.value,
      }));
    }
  };

  const baixarImagem = async (imagem) => {
    try {
      const url = `${API_BASE_URL}${imagem.url}`;

      console.log("Baixando imagem:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao baixar imagem");
      }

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
      const url = `${API_BASE_URL}/home/solicitacoes/imagem/${solicitacao?.protocolo}/${imagemParaExcluir.id}`;

      console.log("Excluindo imagem:", url);

      const response = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao excluir imagem");
      }

      if (solicitacao?.protocolo) {
        await carregarImagens(solicitacao.protocolo);
      }

      setSnackbarMessage("Imagem excluída com sucesso!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Erro ao excluir imagem:", error);

      setSnackbarMessage("Erro ao excluir imagem: " + error.message);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setExcluirDialogOpen(false);
      setImagemParaExcluir(null);
    }
  };

  const fetchDetalhes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const protocoloValue =
        typeof protocolo === "object" ? protocolo.protocolo : protocolo;

      if (!protocoloValue) {
        throw new Error("Protocolo não informado");
      }

      const url = `${API_BASE_URL}/home/solicitacoes/protocolo/${protocoloValue}`;

      console.log("Buscando detalhes em:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Acesso negado. Verifique se o backend permite acesso sem autenticação."
          );
        }

        if (response.status === 404) {
          throw new Error("Solicitação não encontrada");
        }

        if (response.status === 500) {
          throw new Error("Erro no servidor. Tente novamente mais tarde.");
        }

        throw new Error(
          `Erro ${response.status}: Falha ao carregar detalhes`
        );
      }

      const data = await response.json();

      if (!data) {
        throw new Error("Dados da solicitação não encontrados");
      }

      setSolicitacao(data);

      if (data.protocolo) {
        await Promise.all([
          carregarHistorico(data.protocolo),
          carregarImagens(data.protocolo),
          carregarAvaliacaoExistente(data.protocolo),
        ]);
      }
    } catch (error) {
      console.error("Erro ao carregar detalhes:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [
    protocolo,
    carregarHistorico,
    carregarImagens,
    carregarAvaliacaoExistente,
  ]);

  useEffect(() => {
    if (protocolo) {
      fetchDetalhes();
    } else {
      setError("Nenhum protocolo informado");
      setLoading(false);
    }
  }, [protocolo, fetchDetalhes]);

  // Mesmo comportamento do Native:
  // se estiver concluída e ainda não tiver avaliação,
  // abre o diálogo antes de permitir a saída.
  const handleVoltar = () => {
    const statusConcluido = verificarStatusConcluido(
      solicitacao?.status
    );

    if (statusConcluido && !avaliacao.jaAvaliou) {
      setAvaliacaoDialogOpen(true);
      return;
    }

    if (onBack) {
      onBack();
    }
  };

  // Salva a avaliação e somente depois retorna.
  const handleAvaliarAntesDeSair = async () => {
    if (avaliacao.nota === 0) {
      setSnackbarMessage("Selecione uma nota antes de avaliar.");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    const sucesso = await salvarAvaliacao();

    if (sucesso) {
      setAvaliacaoDialogOpen(false);

      if (onBack) {
        onBack();
      }
    }
  };

  // Permite sair sem avaliar, como no Native.
  const handleContinuarSemAvaliar = () => {
    setAvaliacaoDialogOpen(false);

    if (onBack) {
      onBack();
    }
  };

  const handleTentarNovamente = () => {
    fetchDetalhes();
  };

  const handleAbrirHistoricoDrawer = () => {
    setHistoricoDrawerOpen(true);
  };

  const handleFecharHistoricoDrawer = () => {
    setHistoricoDrawerOpen(false);
  };

  const abrirPreview = (url) => {
    setPreviewUrl(url);
    setPreviewOpen(true);
  };

  const fecharPreview = () => {
    setPreviewOpen(false);
    setPreviewUrl("");
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const confirmarExcluirImagem = (imagem) => {
    setImagemParaExcluir(imagem);
    setExcluirDialogOpen(true);
  };

  const getStatusChip = (status) => {
    const statusNormalizado = String(status || "")
      .toLowerCase()
      .trim();

    let config = null;

    for (const [key, value] of Object.entries(statusConfig)) {
      if (key.toLowerCase() === statusNormalizado) {
        config = value;
        break;
      }
    }

    if (!config) {
      config = {
        color: "default",
        icon: <LabelIcon />,
        label: status || "Desconhecido",
      };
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
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dataHora;
    }
  };

  const formatarDataHistorico = (dataHora) => {
    if (!dataHora) return "-";

    try {
      return new Date(dataHora).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dataHora;
    }
  };

  const getStatusColorHistorico = (status) => {
    const statusNormalizado = normalizarStatus(status);

    switch (statusNormalizado) {
      case "aberto":
        return "#1976D2";

      case "em analise":
      case "em andamento":
        return "#FF9800";

      case "atendida":
      case "concluido":
      case "finalizado":
      case "finalizada":
        return "#4CAF50";

      case "cancelada":
      case "cancelado":
        return "#f44336";

      default:
        return "#9e9e9e";
    }
  };

  const getStatusIconHistorico = (status) => {
    const statusNormalizado = normalizarStatus(status);

    switch (statusNormalizado) {
      case "aberto":
        return <InfoIcon fontSize="small" sx={{ color: "#1976D2" }} />;

      case "em analise":
      case "em andamento":
        return <ScheduleIcon fontSize="small" sx={{ color: "#FF9800" }} />;

      case "atendida":
      case "concluido":
      case "finalizado":
      case "finalizada":
        return (
          <CheckCircleIcon fontSize="small" sx={{ color: "#4CAF50" }} />
        );

      case "cancelada":
      case "cancelado":
        return <WarningIcon fontSize="small" sx={{ color: "#f44336" }} />;

      default:
        return <InfoIcon fontSize="small" />;
    }
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            p: 3,
            background:
              "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
          }}
        >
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
        <Box
          sx={{
            minHeight: "100vh",
            background:
              "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
          }}
        >
          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper
              sx={{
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
                  background:
                    "linear-gradient(90deg, #f44336 0%, #ff7961 100%)",
                },
              }}
            >
              <ErrorIcon
                sx={{ fontSize: 60, color: "error.main", mb: 2 }}
              />

              <Typography
                variant="h6"
                color="error"
                gutterBottom
                sx={{ fontWeight: 700 }}
              >
                Erro ao carregar solicitação
              </Typography>

              <Typography color="textSecondary" sx={{ mb: 3 }}>
                {error}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <Button
                  onClick={handleTentarNovamente}
                  variant="contained"
                  startIcon={<RefreshIcon />}
                  sx={{
                    borderRadius: 2,
                    background:
                      "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    textTransform: "none",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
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
        <Box
          sx={{
            minHeight: "100vh",
            background:
              "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
          }}
        >
          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper
              sx={{
                p: 4,
                textAlign: "center",
                borderRadius: 3,
                border: "1px solid rgba(21, 101, 192, 0.1)",
              }}
            >
              <ErrorIcon
                sx={{ fontSize: 60, color: "warning.main", mb: 2 }}
              />

              <Typography
                variant="h6"
                gutterBottom
                sx={{ fontWeight: 700 }}
              >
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
                  background:
                    "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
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
      {/* DIÁLOGO DE AVALIAÇÃO */}
      <Dialog
        open={avaliacaoDialogOpen}
        onClose={handleContinuarSemAvaliar}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 700,
            color: "#0D47A1",
          }}
        >
          Avalie nosso atendimento
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ textAlign: "center", mb: 2 }}>
            Esta solicitação foi concluída e ainda não foi avaliada.
            Deseja avaliar o atendimento antes de sair?
          </Typography>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 1,
              mb: 2,
            }}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon
                key={star}
                onClick={() => handleNotaChange(star)}
                onMouseEnter={() => setHoverAvaliacao(star)}
                onMouseLeave={() => setHoverAvaliacao(0)}
                sx={{
                  fontSize: 38,
                  cursor: "pointer",
                  color:
                    (hoverAvaliacao || avaliacao.nota) >= star
                      ? "#FFD700"
                      : "#e0e0e0",
                  transition: "color 0.2s, transform 0.2s",
                  "&:hover": {
                    transform: "scale(1.1)",
                  },
                }}
              />
            ))}
          </Box>

          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ textAlign: "center", mb: 2 }}
          >
            {avaliacao.nota === 0 && "Clique nas estrelas para dar sua nota"}
            {avaliacao.nota === 1 && "Muito Ruim"}
            {avaliacao.nota === 2 && "Ruim"}
            {avaliacao.nota === 3 && "Regular"}
            {avaliacao.nota === 4 && "Bom"}
            {avaliacao.nota === 5 && "Excelente!"}
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            label="Comentário (opcional)"
            placeholder="Conte-nos sua experiência..."
            value={avaliacao.comentario}
            onChange={handleComentarioChange}
          />
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,
            pt: 0,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={handleAvaliarAntesDeSair}
            disabled={avaliacao.loading || avaliacao.nota === 0}
            startIcon={
              avaliacao.loading ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <StarIcon />
              )
            }
            sx={{
              borderRadius: 2,
              bgcolor: "#FFD700",
              color: "#333",
              fontWeight: 700,
              "&:hover": {
                bgcolor: "#FFC107",
              },
            }}
          >
            {avaliacao.loading ? "Salvando..." : "Avaliar Agora"}
          </Button>

          <Button
            fullWidth
            onClick={handleContinuarSemAvaliar}
            disabled={avaliacao.loading}
            sx={{
              borderRadius: 2,
              textTransform: "none",
            }}
          >
            Continuar sem avaliar
          </Button>
        </DialogActions>
      </Dialog>

      {/* VISUALIZAÇÃO DA IMAGEM */}
      <Dialog
        open={previewOpen}
        onClose={fecharPreview}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background:
              "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
            color: "white",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Visualização da imagem
          </Typography>

          <IconButton onClick={fecharPreview} sx={{ color: "white" }}>
            <CancelIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2 }}>
          <Box sx={{ textAlign: "center" }}>
            <img
              src={previewUrl}
              alt="Pré-visualização"
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* CONFIRMAÇÃO DE EXCLUSÃO */}
      <Dialog
        open={excluirDialogOpen}
        onClose={() => setExcluirDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: 3 },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <WarningIcon color="error" />

          <Typography variant="h6" fontWeight={700}>
            Confirmar exclusão
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir esta imagem? Esta ação não pode
            ser desfeita.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setExcluirDialogOpen(false)}
            sx={{ borderRadius: 2 }}
          >
            Cancelar
          </Button>

          <Button
            onClick={excluirImagem}
            color="error"
            variant="contained"
            sx={{ borderRadius: 2 }}
          >
            Excluir
          </Button>
        </DialogActions>
      </Dialog>

      <Box
        sx={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
          py: { xs: 2, sm: 4 },
        }}
      >
        <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2 } }}>
          <Box sx={{ mb: 3 }}>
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
              Voltar
            </Button>
          </Box>

          <Paper
            elevation={3}
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              border: "1px solid rgba(21, 101, 192, 0.1)",
            }}
          >
            <Box
              sx={{
                background:
                  "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                color: "white",
                p: { xs: 2, sm: 3 },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "1rem", sm: "1.25rem" },
                  opacity: 0.9,
                }}
              >
                Detalhes da Solicitação
              </Typography>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  mt: 1,
                  fontSize: { xs: "1.5rem", sm: "2rem" },
                  wordBreak: "break-word",
                }}
              >
                Protocolo: {solicitacao.protocolo}
              </Typography>
            </Box>

            <Box sx={{ p: { xs: 2, sm: 3 } }}>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <ScheduleIcon sx={{ color: "#1976D2" }} />

                    <Typography variant="body2" color="textSecondary">
                      Data/Hora:
                    </Typography>

                    <Typography variant="body2" fontWeight={500}>
                      {formatarData(solicitacao.dataHora)}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: {
                        xs: "flex-start",
                        sm: "flex-end",
                      },
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <LabelIcon sx={{ color: "#1976D2" }} />

                    <Typography variant="body2" color="textSecondary">
                      Status:
                    </Typography>

                    {getStatusChip(solicitacao.status)}
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Card
                elevation={0}
                sx={{
                  mb: 3,
                  background: alpha("#E3F2FD", 0.5),
                  borderRadius: 2,
                  border: "1px solid rgba(25, 118, 210, 0.1)",
                }}
              >
                <CardContent>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: "#1976D2",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                    gutterBottom
                  >
                    <AssignmentIcon fontSize="small" />
                    Tipo de Solicitação
                  </Typography>

                  <Typography variant="body1" fontWeight={500}>
                    {tipoIcon[solicitacao.tipo] || "📋"}{" "}
                    {tipoLabel[solicitacao.tipo] || solicitacao.tipo}
                  </Typography>
                </CardContent>
              </Card>

              {(imagens.length > 0 || loadingImagens) && (
                <>
                  <Divider sx={{ my: 2 }} />

                  <Typography
                    variant="subtitle1"
                    sx={{
                      mb: 2,
                      fontWeight: 700,
                      color: "#0D47A1",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <ImageIcon fontSize="small" />
                    Imagens Anexadas ({imagens.length})
                  </Typography>

                  {loadingImagens ? (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 3,
                      }}
                    >
                      <CircularProgress
                        size={30}
                        sx={{ color: "#1976D2" }}
                      />
                    </Box>
                  ) : (
                    <ImageList
                      sx={{
                        mb: 3,
                        gridTemplateColumns: {
                          xs: "repeat(2, 1fr) !important",
                          sm: "repeat(3, 1fr) !important",
                          md: "repeat(4, 1fr) !important",
                        },
                      }}
                      gap={8}
                    >
                      {imagens.map((imagem, index) => (
                        <ImageListItem
                          key={imagem.id || index}
                          sx={{ position: "relative" }}
                        >
                          <img
                            src={`${API_BASE_URL}${imagem.url}`}
                            alt={`Imagem ${index + 1} da solicitação`}
                            loading="lazy"
                            style={{
                              width: "100%",
                              height: 120,
                              objectFit: "cover",
                              borderRadius: 8,
                              cursor: "pointer",
                            }}
                            onClick={() =>
                              abrirPreview(`${API_BASE_URL}${imagem.url}`)
                            }
                          />

                          <ImageListItemBar
                            title={`Imagem ${index + 1}`}
                            subtitle={imagem.nome}
                            actionIcon={
                              <Box sx={{ display: "flex", gap: 0.5 }}>
                                <IconButton
                                  sx={{
                                    color: "white",
                                    "&:hover": {
                                      transform: "scale(1.1)",
                                    },
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    baixarImagem(imagem);
                                  }}
                                  title="Baixar imagem"
                                >
                                  <DownloadImageIcon fontSize="small" />
                                </IconButton>

                                <IconButton
                                  sx={{
                                    color: "white",
                                    "&:hover": {
                                      transform: "scale(1.1)",
                                    },
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    confirmarExcluirImagem(imagem);
                                  }}
                                  title="Excluir imagem"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>

                                <IconButton
                                  sx={{
                                    color: "white",
                                    "&:hover": {
                                      transform: "scale(1.1)",
                                    },
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    abrirPreview(
                                      `${API_BASE_URL}${imagem.url}`
                                    );
                                  }}
                                  title="Ampliar imagem"
                                >
                                  <ZoomInIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            }
                            sx={{
                              borderBottomLeftRadius: "8px",
                              borderBottomRightRadius: "8px",
                              background:
                                "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.3))",
                            }}
                          />
                        </ImageListItem>
                      ))}
                    </ImageList>
                  )}
                </>
              )}

              <Typography
                variant="subtitle1"
                sx={{
                  mb: 2,
                  fontWeight: 700,
                  color: "#0D47A1",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <PersonIcon fontSize="small" />
                Dados Pessoais
              </Typography>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <PersonIcon
                      sx={{ color: "#1976D2" }}
                      fontSize="small"
                    />

                    <Typography variant="body2" color="textSecondary">
                      Nome:
                    </Typography>

                    <Typography variant="body2" fontWeight={500}>
                      {solicitacao.nome}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <EmailIcon
                      sx={{ color: "#1976D2" }}
                      fontSize="small"
                    />

                    <Typography variant="body2" color="textSecondary">
                      E-mail:
                    </Typography>

                    <Typography
                      variant="body2"
                      fontWeight={500}
                      sx={{ wordBreak: "break-all" }}
                    >
                      {solicitacao.email}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <PhoneIcon
                      sx={{ color: "#1976D2" }}
                      fontSize="small"
                    />

                    <Typography variant="body2" color="textSecondary">
                      Telefone:
                    </Typography>

                    <Typography variant="body2" fontWeight={500}>
                      {solicitacao.telefone}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="subtitle1"
                sx={{
                  mb: 2,
                  fontWeight: 700,
                  color: "#0D47A1",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <HomeIcon fontSize="small" />
                Endereço
              </Typography>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <LocationOnIcon
                      sx={{ color: "#1976D2" }}
                      fontSize="small"
                    />

                    <Typography variant="body2" color="textSecondary">
                      Endereço:
                    </Typography>

                    <Typography variant="body2" fontWeight={500}>
                      {solicitacao.endereco}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Bairro:
                  </Typography>

                  <Typography variant="body2" fontWeight={500}>
                    {solicitacao.bairro || "-"}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Município / CEP:
                  </Typography>

                  <Typography variant="body2" fontWeight={500}>
                    {solicitacao.municipio || "-"} / {solicitacao.cep || "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="subtitle1"
                sx={{
                  mb: 2,
                  fontWeight: 700,
                  color: "#0D47A1",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <DescriptionIcon fontSize="small" />
                Comentários
              </Typography>

              <Card
                elevation={0}
                sx={{
                  mb: 2,
                  background: alpha("#E3F2FD", 0.3),
                  borderRadius: 2,
                  border: "1px solid rgba(25, 118, 210, 0.1)",
                }}
              >
                <CardContent>
                  <Typography
                    variant="subtitle2"
                    color="textSecondary"
                    gutterBottom
                  >
                    Comentário do Usuário:
                  </Typography>

                  <Typography variant="body2">
                    {solicitacao.comentarioUsuario || "Nenhum comentário"}
                  </Typography>
                </CardContent>
              </Card>

              {solicitacao.comentarioResp && (
                <Card
                  elevation={0}
                  sx={{
                    background: alpha("#4CAF50", 0.1),
                    borderRadius: 2,
                    border: "1px solid #4CAF50",
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="subtitle2"
                      color="success.main"
                      gutterBottom
                    >
                      ✓ Resposta da Prefeitura:
                    </Typography>

                    <Typography variant="body2">
                      {solicitacao.comentarioResp}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              <Divider sx={{ my: 3 }} />

              {/* HISTÓRICO */}
              <Box sx={{ mb: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      color: "#0D47A1",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <HistoryIcon fontSize="small" />
                    Histórico da Solicitação
                  </Typography>

                  {historico.length > 0 && (
                    <Button
                      size="small"
                      onClick={handleAbrirHistoricoDrawer}
                      endIcon={<HistoryIcon />}
                      sx={{
                        color: "#1976D2",
                        borderRadius: 2,
                      }}
                    >
                      Ver histórico completo ({historico.length})
                    </Button>
                  )}
                </Box>

                {loadingHistorico ? (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      py: 3,
                    }}
                  >
                    <CircularProgress
                      size={30}
                      sx={{ color: "#1976D2" }}
                    />
                  </Box>
                ) : historico.length > 0 ? (
                  <Box sx={{ maxHeight: "300px", overflow: "auto" }}>
                    {historico.slice(0, 3).map((item, index) => (
                      <Box key={item.id || index} sx={{ mb: 1.5 }}>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 2,
                            p: 1.5,
                            bgcolor:
                              index === 0
                                ? alpha("#1976D2", 0.08)
                                : index % 2 === 0
                                  ? "#fafafa"
                                  : "white",
                            borderRadius: 2,
                            borderLeft: `3px solid ${getStatusColorHistorico(
                              item.status
                            )}`,
                          }}
                        >
                          <Box sx={{ minWidth: "140px" }}>
                            <Typography variant="caption" fontWeight={500}>
                              {formatarDataHistorico(item.dataHora)}
                            </Typography>
                          </Box>

                          <Box sx={{ flex: 1 }}>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                mb: 0.5,
                              }}
                            >
                              {getStatusIconHistorico(item.status)}

                              <Typography variant="body2" fontWeight={600}>
                                {item.status}
                              </Typography>
                            </Box>

                            {item.observacao && (
                              <Typography
                                variant="caption"
                                color="textSecondary"
                              >
                                {item.observacao}
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {index < Math.min(historico.length, 3) - 1 && (
                          <Divider sx={{ my: 1 }} />
                        )}
                      </Box>
                    ))}

                    {historico.length > 3 && (
                      <Box sx={{ textAlign: "center", mt: 2 }}>
                        <Button
                          size="small"
                          onClick={handleAbrirHistoricoDrawer}
                          sx={{ color: "#1976D2" }}
                        >
                          + Ver mais {historico.length - 3} alterações
                        </Button>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      textAlign: "center",
                      py: 3,
                      bgcolor: "#f5f5f5",
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="body2" color="textSecondary">
                      Nenhum histórico de alterações encontrado
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* AVALIAÇÃO */}
              {solicitacao && solicitacao.status && (
                <Box sx={{ mt: 2 }}>
                  <Divider sx={{ my: 3 }} />

                  <Paper
                    elevation={2}
                    sx={{
                      p: { xs: 2, sm: 3 },
                      borderRadius: 3,
                      bgcolor: avaliacao.jaAvaliou
                        ? "#f5f5f5"
                        : alpha("#FFD700", 0.08),
                      border: avaliacao.jaAvaliou
                        ? "1px solid #e0e0e0"
                        : "1px solid #FFD700",
                      position: "relative",
                      overflow: "hidden",
                      "&::before": !avaliacao.jaAvaliou
                        ? {
                            content: '""',
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            height: 4,
                            background:
                              "linear-gradient(90deg, #FFD700 0%, #FFC107 100%)",
                          }
                        : {},
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        mb: 2,
                        fontWeight: 700,
                        color: avaliacao.jaAvaliou
                          ? "text.secondary"
                          : "#0D47A1",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <StarIcon
                        fontSize="small"
                        sx={{ color: "#FFD700" }}
                      />

                      {avaliacao.jaAvaliou
                        ? "Sua Avaliação"
                        : "Avalie nosso atendimento"}
                    </Typography>

                    {avaliacao.jaAvaliou ? (
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 2,
                            flexWrap: "wrap",
                          }}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIcon
                              key={star}
                              sx={{
                                fontSize: { xs: 28, sm: 32 },
                                color:
                                  star <= avaliacao.nota
                                    ? "#FFD700"
                                    : "#e0e0e0",
                              }}
                            />
                          ))}

                          <Typography
                            variant="body2"
                            color="textSecondary"
                            sx={{ ml: { xs: 0, sm: 1 } }}
                          >
                            Nota {avaliacao.nota}/5
                          </Typography>
                        </Box>

                        {avaliacao.comentario && (
                          <Box sx={{ mt: 1 }}>
                            <Typography
                              variant="caption"
                              color="textSecondary"
                            >
                              Seu comentário:
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{ mt: 0.5, fontStyle: "italic" }}
                            >
                              "{avaliacao.comentario}"
                            </Typography>
                          </Box>
                        )}

                        <Typography
                          variant="caption"
                          color="textSecondary"
                          sx={{ display: "block", mt: 1 }}
                        >
                          Obrigado pelo seu feedback!
                        </Typography>
                      </Box>
                    ) : (
                      <Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            sx={{ mb: 1 }}
                          >
                            Como você avalia nosso atendimento?
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              gap: { xs: 0.5, sm: 1 },
                              alignItems: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <StarIcon
                                key={star}
                                onClick={() => handleNotaChange(star)}
                                onMouseEnter={() =>
                                  setHoverAvaliacao(star)
                                }
                                onMouseLeave={() =>
                                  setHoverAvaliacao(0)
                                }
                                sx={{
                                  fontSize: { xs: 32, sm: 40 },
                                  cursor: "pointer",
                                  color:
                                    (hoverAvaliacao || avaliacao.nota) >=
                                    star
                                      ? "#FFD700"
                                      : "#e0e0e0",
                                  transition: "color 0.2s, transform 0.2s",
                                  "&:hover": {
                                    transform: "scale(1.1)",
                                  },
                                }}
                              />
                            ))}

                            <Typography
                              variant="body2"
                              color="textSecondary"
                              sx={{
                                ml: { xs: 0, sm: 2 },
                                mt: { xs: 1, sm: 0 },
                              }}
                            >
                              {avaliacao.nota === 0 &&
                                "⭐ Clique nas estrelas para avaliar"}
                              {avaliacao.nota === 1 && "Muito Ruim"}
                              {avaliacao.nota === 2 && "Ruim"}
                              {avaliacao.nota === 3 && "Regular"}
                              {avaliacao.nota === 4 && "Bom"}
                              {avaliacao.nota === 5 && "Excelente!"}
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            sx={{ mb: 1 }}
                          >
                            Comentário (opcional):
                          </Typography>

                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            variant="outlined"
                            placeholder="Conte-nos sua experiência com nosso serviço..."
                            value={avaliacao.comentario}
                            onChange={handleComentarioChange}
                            disabled={avaliacao.jaAvaliou}
                            size="small"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                backgroundColor: "#FAFAFA",
                                "&:hover fieldset": {
                                  borderColor: "#1976D2",
                                },
                              },
                            }}
                          />
                        </Box>

                        <Button
                          variant="contained"
                          onClick={salvarAvaliacao}
                          disabled={
                            avaliacao.loading || avaliacao.nota === 0
                          }
                          startIcon={
                            avaliacao.loading ? (
                              <CircularProgress
                                size={20}
                                sx={{ color: "#333" }}
                              />
                            ) : (
                              <StarIcon />
                            )
                          }
                          sx={{
                            bgcolor: "#FFD700",
                            color: "#333",
                            fontWeight: 600,
                            borderRadius: 2,
                            "&:hover": {
                              bgcolor: "#FFC107",
                              transform: "translateY(-1px)",
                            },
                            "&:disabled": {
                              bgcolor: "#e0e0e0",
                            },
                            transition: "all 0.3s ease",
                          }}
                        >
                          {avaliacao.loading
                            ? "Salvando..."
                            : "Salvar Avaliação"}
                        </Button>
                      </Box>
                    )}
                  </Paper>
                </Box>
              )}
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* DRAWER DO HISTÓRICO */}
      <Drawer
        anchor="bottom"
        open={historicoDrawerOpen}
        onClose={handleFecharHistoricoDrawer}
        sx={{
          "& .MuiDrawer-paper": {
            height: "auto",
            maxHeight: "80vh",
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <HistoryIcon sx={{ color: "#1976D2" }} />

              <Typography
                variant="h6"
                sx={{ fontWeight: 700, color: "#0D47A1" }}
              >
                Histórico Completo - Protocolo {solicitacao?.protocolo}
              </Typography>
            </Box>

            <IconButton
              onClick={handleFecharHistoricoDrawer}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <Divider sx={{ mb: 2 }} />

          {loadingHistorico ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 4,
              }}
            >
              <CircularProgress sx={{ color: "#1976D2" }} />
            </Box>
          ) : historico.length > 0 ? (
            <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
              {historico.map((item, index) => (
                <Box key={item.id || index} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      p: 2,
                      bgcolor:
                        index === 0
                          ? alpha("#1976D2", 0.08)
                          : index % 2 === 0
                            ? "#fafafa"
                            : "white",
                      borderRadius: 2,
                      borderLeft: `4px solid ${getStatusColorHistorico(
                        item.status
                      )}`,
                    }}
                  >
                    <Box sx={{ minWidth: "150px" }}>
                      <Typography variant="body2" fontWeight={500}>
                        {formatarDataHistorico(item.dataHora)}
                      </Typography>
                    </Box>

                    <Box sx={{ flex: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 0.5,
                        }}
                      >
                        {getStatusIconHistorico(item.status)}

                        <Typography variant="body2" fontWeight={600}>
                          {item.status}
                        </Typography>
                      </Box>

                      {item.observacao && (
                        <Typography
                          variant="body2"
                          color="textSecondary"
                        >
                          {item.observacao}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {index < historico.length - 1 && (
                    <Divider sx={{ my: 1 }} />
                  )}
                </Box>
              ))}
            </Box>
          ) : (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography color="textSecondary">
                Nenhum histórico de alterações encontrado
              </Typography>
            </Box>
          )}
        </Box>
      </Drawer>

      {/* MENSAGENS */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{
            width: "100%",
            borderRadius: 2,
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default ProtocoloDetalhe;
