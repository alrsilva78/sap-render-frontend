// src/components/ConsultaAvaliacao.jsx
import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  alpha,
  Button,
  Divider,
} from "@mui/material";
import {
  Assessment as AssessmentIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  CheckCircle as CheckCircleIcon,
  ArrowBack as ArrowBackIcon,
  LocationOn as LocationOnIcon,
  TrendingUp as TrendingUpIcon,
  RateReview as RateReviewIcon,
} from "@mui/icons-material";
import { useAuth } from "./AuthContext";

const API_BASE_URL = (() => {
  if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    return `https://${window.location.hostname}`;
  }
  return "http://localhost:8080";
})();

// Função para determinar a cor da borda baseada na avaliação
const getBorderColorByRating = (media) => {
  console.log("getBorderColorByRating recebeu:", media, "tipo:", typeof media);
  
  if (!media || media === 0) return "#9e9e9e"; // Cinza - Sem avaliação
  if (media < 3) return "#f44336"; // Vermelho - Ruim (1 a 2.9)
  if (media < 4) return "#ff9800"; // Laranja - Regular (3 a 3.9)
  if (media < 5) return "#2196f3"; // Azul - Bom (4 a 4.9)
  return "#4caf50"; // Verde - Excelente (5)
};

// Função para obter a cor de fundo do card baseada na avaliação (apenas para o cabeçalho)
const getCardBackgroundColor = (media) => {
  console.log("getCardBackgroundColor recebeu:", media, "tipo:", typeof media);
  
  if (!media || media === 0) return alpha("#9e9e9e", 0.25); // Cinza
  if (media < 3) return alpha("#f44336", 0.25); // Vermelho - Ruim
  if (media < 4) return alpha("#ff9800", 0.25); // Laranja - Regular
  if (media < 5) return alpha("#2196f3", 0.25); // Azul - Bom
  return alpha("#4caf50", 0.25); // Verde - Excelente
};

// Função para obter a cor do texto do cabeçalho
const getHeaderTextColor = (media) => {
  if (!media || media === 0) return "#757575";
  if (media < 3) return "#c62828"; // Ruim
  if (media < 4) return "#e65100"; // Regular
  if (media < 5) return "#1565c0"; // Bom
  return "#2e7d32"; // Excelente
};

// Função para obter o status baseado na avaliação
const getRatingStatus = (media) => {
  if (!media || media === 0) return { text: "Sem avaliação", color: "#9e9e9e" };
  if (media < 3) return { text: "Ruim", color: "#f44336" };
  if (media < 4) return { text: "Regular", color: "#ff9800" };
  if (media < 5) return { text: "Bom", color: "#2196f3" };
  return { text: "Excelente", color: "#4caf50" };
};

// Componente de estrelas para média - Estrelas PRETAS
const RatingStars = ({ rating, size = 20 }) => {
  const fullStars = Math.floor(rating);
  
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      {[...Array(5)].map((_, i) => {
        if (i < fullStars) {
          return <StarIcon key={i} sx={{ fontSize: size, color: "#000000" }} />;
        } else {
          return <StarBorderIcon key={i} sx={{ fontSize: size, color: "#000000", opacity: 0.5 }} />;
        }
      })}
      <Typography variant="caption" sx={{ ml: 1, color: "text.secondary" }}>
        ({rating.toFixed(1)})
      </Typography>
    </Box>
  );
};

// Componente de barra de progresso para distribuição de notas
const NotaDistributionBar = ({ nota, count, total }) => {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  
  const getBarColor = (notaValue) => {
    if (notaValue === 5) return "#4caf50";
    if (notaValue === 4) return "#2196f3";
    if (notaValue === 3) return "#ff9800";
    if (notaValue === 2) return "#f44336";
    if (notaValue === 1) return "#f44336";
    return "#9e9e9e";
  };
  
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
      <Box sx={{ minWidth: 60, display: "flex", alignItems: "center", gap: 0.5 }}>
        <Typography variant="body2" fontWeight={500}>{nota}</Typography>
        <StarIcon sx={{ fontSize: 16, color: "#000000" }} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <LinearProgress
          variant="determinate"
          value={percentage}
          sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: alpha(getBarColor(nota), 0.2),
            "& .MuiLinearProgress-bar": {
              backgroundColor: getBarColor(nota),
              borderRadius: 4,
            },
          }}
        />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>
        {count} ({percentage.toFixed(1)}%)
      </Typography>
    </Box>
  );
};

function ConsultaAvaliacao({ onBack }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dados, setDados] = useState({
    totalProtocolos: 0,
    protocolosConcluidos: 0,
    percentualConcluidos: 0,
    mediaAvaliacoes: 0,
    distribuicaoNotas: {},
    bairros: [],
  });

  const { getToken, logout } = useAuth();

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = getToken();
      
      if (!token) {
        throw new Error("Usuário não autenticado. Faça login novamente.");
      }

      const response = await fetch(`${API_BASE_URL}/admin/avaliacoes/dashboard`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        logout();
        throw new Error("Sessão expirada. Faça login novamente.");
      }

      if (!response.ok) {
        throw new Error("Erro ao carregar dados");
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      console.log("📊 Dados recebidos do backend:", data);
      console.log("📊 Bairros:", data.bairros);
      
      if (data.bairros && data.bairros.length > 0) {
        data.bairros.forEach((bairro, idx) => {
          console.log(`Bairro ${idx + 1}: ${bairro.nome} - Média: ${bairro.mediaAvaliacao} - Nota: ${typeof bairro.mediaAvaliacao}`);
        });
      }
      
      setDados(data);
    } catch (err) {
      console.error("Erro ao carregar dashboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getToken, logout]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const borderColor = getBorderColorByRating(dados.mediaAvaliacoes);
  const headerBackgroundColor = getCardBackgroundColor(dados.mediaAvaliacoes);
  const ratingStatus = getRatingStatus(dados.mediaAvaliacoes);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        }}
      >
        <CircularProgress color="primary" size={50} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
          p: 2,
        }}
      >
        <Container maxWidth="md">
          <Paper
            elevation={3}
            sx={{
              p: 4,
              textAlign: "center",
              borderRadius: 4,
              border: `2px solid #f44336`,
            }}
          >
            <Typography variant="h6" color="error" gutterBottom>
              Erro ao carregar dados
            </Typography>
            <Typography color="textSecondary" sx={{ mb: 3 }}>
              {error}
            </Typography>
            <Button variant="contained" onClick={fetchDashboardData}>
              Tentar Novamente
            </Button>
            <Button 
              variant="outlined" 
              onClick={onBack}
              sx={{ ml: 2 }}
            >
              Voltar
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        p: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="xl">
        {/* Botão Voltar */}
        <Box sx={{ mb: 3 }}>
          <Button
            onClick={onBack}
            startIcon={<ArrowBackIcon />}
            sx={{
              color: "#1565C0",
              backgroundColor: alpha("#fff", 0.9),
              px: 2,
              "&:hover": {
                backgroundColor: "#fff",
                transform: "translateX(-4px)",
              },
              textTransform: "none",
              fontWeight: 500,
              transition: "all 0.3s ease",
            }}
          >
            Voltar ao Painel
          </Button>
        </Box>

        {/* Título */}
        <Box sx={{ mb: 4, textAlign: "center" }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: "#0D47A1",
              mb: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            <AssessmentIcon sx={{ fontSize: 40 }} />
            Consulta de Avaliações
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Análise de satisfação e desempenho por bairro
          </Typography>
        </Box>

        {/* Card Principal */}
        <Card
          sx={{
            mb: 4,
            borderRadius: 4,
            border: `3px solid ${borderColor}`,
            boxShadow: `0 4px 20px ${alpha(borderColor, 0.3)}`,
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: `0 8px 30px ${alpha(borderColor, 0.4)}`,
            },
          }}
        >
          {/* Cabeçalho colorido do Card Principal */}
          <Box
            sx={{
              bgcolor: headerBackgroundColor,
              borderBottom: `2px solid ${borderColor}`,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
              p: 2,
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                color: "#0D47A1",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <AssessmentIcon />
              Resumo Geral
            </Typography>
          </Box>

          <CardContent sx={{ bgcolor: "#ffffff", borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}>
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h2" sx={{ fontWeight: 700, color: "#1976D2" }}>
                    {dados.totalProtocolos}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    Total de Protocolos
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5, mt: 1 }}>
                    <CheckCircleIcon sx={{ fontSize: 20, color: "#4caf50" }} />
                    <Typography variant="body2">
                      {dados.protocolosConcluidos} concluídos ({dados.percentualConcluidos}%)
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              {/* Média do Topo - Estrelas e Status em PRETO */}
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h2" sx={{ fontWeight: 700, color: "#000000" }}>
                    {dados.mediaAvaliacoes.toFixed(1)}
                  </Typography>
                  <RatingStars rating={dados.mediaAvaliacoes} size={28} />
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 1,
                      color: "#000000",
                      fontWeight: 500,
                    }}
                  >
                    {ratingStatus.text}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: "center" }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1,
                      px: 3,
                      py: 1.5,
                      borderRadius: 3,
                      backgroundColor: alpha(ratingStatus.color, 0.1),
                      border: `1px solid ${alpha(ratingStatus.color, 0.3)}`,
                    }}
                  >
                    <TrendingUpIcon sx={{ color: ratingStatus.color }} />
                    <Typography variant="h6" sx={{ fontWeight: 600, color: ratingStatus.color }}>
                      {ratingStatus.text}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Classificação geral do atendimento
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: "#0D47A1" }}>
              Distribuição das Avaliações
            </Typography>
            {[5, 4, 3, 2, 1].map((nota) => {
              const count = dados.distribuicaoNotas[nota] || 0;
              const totalAvaliacoes = Object.values(dados.distribuicaoNotas).reduce((a, b) => a + b, 0);
              return (
                <NotaDistributionBar
                  key={nota}
                  nota={nota}
                  count={count}
                  total={totalAvaliacoes}
                />
              );
            })}
          </CardContent>
        </Card>

        {/* Cards por Bairro */}
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: "#0D47A1" }}>
          <LocationOnIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Desempenho por Bairro
        </Typography>

        <Grid container spacing={3}>
          {dados.bairros && dados.bairros.length > 0 ? (
            dados.bairros.map((bairro, index) => {
              const mediaValue = parseFloat(bairro.mediaAvaliacao) || 0;
              const bairroBorderColor = getBorderColorByRating(mediaValue);
              const bairroCardBackground = getCardBackgroundColor(mediaValue);
              const bairroRatingStatus = getRatingStatus(mediaValue);
              const headerTextColor = getHeaderTextColor(mediaValue);
              
              console.log(`🎨 Bairro: ${bairro.nome}`);
              console.log(`   - Média: ${mediaValue}`);
              console.log(`   - Cor da borda: ${bairroBorderColor}`);
              console.log(`   - Cor do fundo: ${bairroCardBackground}`);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border: `2px solid ${bairroBorderColor}`,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: `0 6px 20px ${alpha(bairroBorderColor, 0.3)}`,
                      },
                    }}
                  >
                    {/* Cabeçalho colorido */}
                    <Box
                      sx={{
                        bgcolor: bairroCardBackground,
                        borderBottom: `2px solid ${bairroBorderColor}`,
                        borderTopLeftRadius: 12,
                        borderTopRightRadius: 12,
                        p: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          color: headerTextColor,
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <LocationOnIcon />
                        {bairro.nome}
                      </Typography>
                    </Box>

                    <CardContent sx={{ bgcolor: "#ffffff" }}>
                      {/* Total e Concluídos */}
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Protocolos:
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {bairro.total}
                          </Typography>
                        </Box>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Concluídos:
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {bairro.concluidos} ({bairro.percentualConcluidos}%)
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={bairro.percentualConcluidos}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: alpha("#4caf50", 0.2),
                            "& .MuiLinearProgress-bar": {
                              backgroundColor: "#4caf50",
                              borderRadius: 3,
                            },
                          }}
                        />
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      {/* Avaliação - Estrelas e Status em PRETO */}
                      <Box sx={{ textAlign: "center" }}>
                        {bairro.totalAvaliacoes > 0 ? (
                          <>
                            <RatingStars rating={mediaValue} size={24} />
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                mt: 1,
                                color: "#000000",
                                fontWeight: 500,
                              }}
                            >
                              {bairroRatingStatus.text}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ({bairro.totalAvaliacoes} avaliações)
                            </Typography>
                          </>
                        ) : (
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
                            <RateReviewIcon sx={{ fontSize: 20, color: "#9e9e9e" }} />
                            <Typography variant="body2" color="text.secondary">
                              Sem avaliações
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })
          ) : (
            <Grid item xs={12}>
              <Paper
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: 3,
                  bgcolor: alpha("#fff", 0.9),
                }}
              >
                <Typography color="text.secondary">
                  Nenhum dado de bairro encontrado
                </Typography>
              </Paper>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
}

export default ConsultaAvaliacao;