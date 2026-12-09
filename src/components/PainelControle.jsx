// src/components/PainelControle.jsx - VERSÃO ESTILIZADA COM PADRÃO LOGIN
import { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  ThemeProvider,
  createTheme,
  IconButton,
  AppBar,
  Toolbar,
  Menu,
  MenuItem,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  alpha,
} from "@mui/material";
import {
  PersonAdd as PersonAddIcon,
  Description as RelatorioIcon,
  Search as ConsultaIcon,
  ArrowBack as ArrowBackIcon,
  Logout as LogoutIcon,
  AccountCircle as AccountCircleIcon,
  BarChart as BarChartIcon,
  Assessment as AssessmentIcon,
  Star as StarIcon,
} from "@mui/icons-material";
import { useAuth } from "./AuthContext";
import AdicionarUsuario from "./AdicionarUsuario";
import ConsultaAdmin from "./ConsultaAdmin";
import ProtocoloDetalheAdmin from "./ProtocoloDetalheAdmin";
import GraficoRegional from "./GraficoRegional";
import RelatorioGeral from "./RelatorioGeral";
import ConsultaAvaliacao from "./ConsultaAvaliacao";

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
    warning: {
      main: "#FF9800",
      light: "#FFB74D",
      dark: "#F57C00",
    },
    info: {
      main: "#9C27B0",
      light: "#BA68C8",
      dark: "#7B1FA2",
    },
    background: {
      default: "#F5F7FA",
      paper: "#FFFFFF",
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
      color: "#0D47A1",
    },
    h5: {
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

function PainelControle({ onBack, onNavigate, onLogout, estadoSalvo, onSalvarEstado }) {
  const { usuario, isAdmin, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [showAdicionarUsuario, setShowAdicionarUsuario] = useState(false);
  const [showConsultaAdmin, setShowConsultaAdmin] = useState(false);
  const [showGraficoRegional, setShowGraficoRegional] = useState(false);
  const [showRelatorioGeral, setShowRelatorioGeral] = useState(false);
  const [showConsultaAvaliacao, setShowConsultaAvaliacao] = useState(false);
  const [openRelatoriosDialog, setOpenRelatoriosDialog] = useState(false);
  const [solicitacaoSelecionadaAdmin, setSolicitacaoSelecionadaAdmin] = useState(null);
  const [showDetalheAdmin, setShowDetalheAdmin] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    if (onLogout) onLogout();
    else if (onBack) onBack();
  };

  const botoes = [
    {
      id: "addUsuario",
      titulo: "Adicionar Usuário",
      descricao: "Cadastre novos administradores e operadores",
      icone: <PersonAddIcon sx={{ fontSize: { xs: 40, sm: 50 } }} />,
      cor: "primary",
      corGradiente: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
      acao: () => setShowAdicionarUsuario(true),
    },
    {
      id: "relatorio",
      titulo: "Relatórios",
      descricao: "Gere relatórios de solicitações e atendimentos",
      icone: <RelatorioIcon sx={{ fontSize: { xs: 40, sm: 50 } }} />,
      cor: "secondary",
      corGradiente: "linear-gradient(135deg, #00A859 0%, #4CD98C 100%)",
      acao: () => setOpenRelatoriosDialog(true),
    },
    {
      id: "consulta",
      titulo: "Consultar Solicitações",
      descricao: "Visualize e gerencie todas as solicitações",
      icone: <ConsultaIcon sx={{ fontSize: { xs: 40, sm: 50 } }} />,
      cor: "info",
      corGradiente: "linear-gradient(135deg, #9C27B0 0%, #BA68C8 100%)",
      acao: () => setShowConsultaAdmin(true),
    },
  ];

  if (showConsultaAvaliacao) {
    return (
      <ConsultaAvaliacao 
        onBack={() => setShowConsultaAvaliacao(false)}
      />
    );
  }

  if (showRelatorioGeral) {
    return (
      <RelatorioGeral 
        onBack={() => setShowRelatorioGeral(false)}
      />
    );
  }

  if (showAdicionarUsuario) {
    return (
      <AdicionarUsuario 
        onBack={() => setShowAdicionarUsuario(false)}
        onSuccess={() => {
          console.log("Usuário cadastrado com sucesso!");
        }}
      />
    );
  }

  if (showConsultaAdmin) {
    return (
      <ConsultaAdmin 
        onBack={() => setShowConsultaAdmin(false)}
        onSelectSolicitacao={(solicitacao) => {
          setSolicitacaoSelecionadaAdmin(solicitacao);
          setShowDetalheAdmin(true);
          setShowConsultaAdmin(false);
        }}
        estadoSalvo={estadoSalvo}
        onSalvarEstado={onSalvarEstado}
      />
    );
  }

  if (showDetalheAdmin && solicitacaoSelecionadaAdmin) {
    return (
      <ProtocoloDetalheAdmin 
        protocolo={solicitacaoSelecionadaAdmin}
        onBack={() => {
          setShowDetalheAdmin(false);
          setSolicitacaoSelecionadaAdmin(null);
          setShowConsultaAdmin(true);
        }}
      />
    );
  }

  if (showGraficoRegional) {
    return (
      <GraficoRegional 
        onBack={() => setShowGraficoRegional(false)}
      />
    );
  }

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
          <Toolbar sx={{ justifyContent: "space-between" }}>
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

            {isAdmin && usuario ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500 }}>
                  Olá, {usuario.nome?.split(" ")[0] || "Admin"}
                </Typography>
                
                <IconButton 
                  onClick={handleMenuOpen} 
                  size="small"
                  sx={{
                    "&:hover": {
                      transform: "scale(1.05)",
                    },
                    transition: "transform 0.3s ease",
                  }}
                >
                  <Avatar sx={{ 
                    width: 32, 
                    height: 32, 
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  }}>
                    {usuario.nome?.charAt(0) || "A"}
                  </Avatar>
                </IconButton>
                
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  PaperProps={{
                    sx: {
                      borderRadius: 2,
                      mt: 1,
                      boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    }
                  }}
                >
                  <MenuItem disabled>
                    <Typography variant="body2" fontWeight={500}>{usuario.nome}</Typography>
                  </MenuItem>
                  <MenuItem disabled>
                    <Typography variant="caption" color="textSecondary">
                      {usuario.cpf}
                    </Typography>
                  </MenuItem>
                  <MenuItem onClick={handleLogout} sx={{ color: "#d32f2f" }}>
                    <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
                    Sair
                  </MenuItem>
                </Menu>
              </Box>
            ) : (
              <Button
                variant="outlined"
                size="small"
                onClick={() => onNavigate?.("login")}
                startIcon={<AccountCircleIcon />}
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
                Acesso Admin
              </Button>
            )}
          </Toolbar>
        </AppBar>

        <Box sx={{ py: { xs: 4, sm: 8 } }}>
          <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
            <Box sx={{ textAlign: "center", mb: { xs: 4, sm: 6 } }}>
              <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                <Box
                  component="img"
                  src="/img/logo.png"
                  alt="Logo SAP"
                  sx={{
                    width: { xs: 100, sm: 120 },
                    height: { xs: 100, sm: 120 },
                    objectFit: "contain",
                  }}
                />
              </Box>
              
              <Paper
                elevation={0}
                sx={{
                  display: "inline-block",
                  px: { xs: 3, sm: 5 },
                  py: { xs: 2, sm: 3 },
                  borderRadius: 4,
                  background: alpha("#fff", 0.9),
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(21, 101, 192, 0.1)",
                  mb: 2,
                }}
              >
                <Typography 
                  variant="h4" 
                  component="h1" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 700, 
                    background: "linear-gradient(135deg, #FF9800 0%, #FFB74D 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    fontSize: { xs: "1.5rem", sm: "2.125rem" },
                    mb: 1,
                  }}
                >
                  Painel de Controle
                </Typography>
                
                <Typography 
                  variant="body1" 
                  sx={{
                    color: "#1565C0",
                    fontWeight: 500,
                    maxWidth: "600px", 
                    mx: "auto",
                    fontSize: { xs: "0.875rem", sm: "1rem" }
                  }}
                >
                  Gerencie usuários, acompanhe relatórios e consulte solicitações
                </Typography>
              </Paper>
            </Box>

            <Grid container spacing={3} justifyContent="center">
              {botoes.map((botao) => (
                <Grid item xs={12} sm={6} md={4} key={botao.id}>
                  <Card 
                    sx={{ 
                      height: "100%",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      borderRadius: 3,
                      position: "relative",
                      overflow: "hidden",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: botao.corGradiente,
                      },
                      "&:hover": {
                        transform: "translateY(-8px)",
                        boxShadow: `0 12px 30px ${alpha(botao.cor === "primary" ? "#1976D2" : botao.cor === "secondary" ? "#00A859" : "#9C27B0", 0.15)}`,
                      },
                    }}
                    onClick={botao.acao}
                  >
                    <CardContent sx={{ 
                      textAlign: "center", 
                      p: { xs: 3, sm: 4 },
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2
                    }}>
                      <Box
                        sx={{
                          width: { xs: 80, sm: 100 },
                          height: { xs: 80, sm: 100 },
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: botao.corGradiente,
                          color: "white",
                          mb: 1,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            transform: "scale(1.05)",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
                          },
                        }}
                      >
                        {botao.icone}
                      </Box>
                      
                      <Typography 
                        variant="h5" 
                        component="h2" 
                        gutterBottom
                        sx={{ 
                          fontWeight: 700,
                          fontSize: { xs: "1.25rem", sm: "1.5rem" },
                          color: botao.cor === "primary" ? "#1976D2" : botao.cor === "secondary" ? "#008040" : "#7B1FA2",
                        }}
                      >
                        {botao.titulo}
                      </Typography>
                      
                      <Typography 
                        variant="body2" 
                        color="textSecondary"
                        sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
                      >
                        {botao.descricao}
                      </Typography>

                      <Box 
                        sx={{ 
                          mt: 2,
                          width: 40,
                          height: 3,
                          background: botao.corGradiente,
                          borderRadius: 1,
                          transition: "width 0.3s ease",
                          "&:hover": {
                            width: 60,
                          },
                        }} 
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mt: { xs: 6, sm: 8 }, textAlign: "center" }}>
              <Paper 
                elevation={0} 
                sx={{ 
                  p: { xs: 2, sm: 3 }, 
                  background: alpha("#fff", 0.9),
                  backdropFilter: "blur(10px)",
                  borderRadius: 3,
                  border: "1px solid rgba(21, 101, 192, 0.1)",
                }}
              >
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500, mb: 0.5 }}>
                  🔒 Área restrita - Apenas administradores autorizados
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Mantenha os dados sempre atualizados e seguros
                </Typography>
              </Paper>
            </Box>
          </Container>
        </Box>

        {/* Dialog de Relatórios com opções */}
        <Dialog 
          open={openRelatoriosDialog} 
          onClose={() => setOpenRelatoriosDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              overflow: "hidden",
            }
          }}
        >
          <DialogTitle sx={{ 
            background: "linear-gradient(135deg, #00A859 0%, #4CD98C 100%)",
            color: "white",
            textAlign: "center",
            fontWeight: 700,
            py: 2,
          }}>
            <AssessmentIcon sx={{ mr: 1, verticalAlign: "middle" }} />
            Relatórios e Análises
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            <List>
              <ListItem disablePadding>
                <ListItemButton 
                  onClick={() => {
                    setOpenRelatoriosDialog(false);
                    setShowRelatorioGeral(true);
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: alpha("#00A859", 0.08),
                    },
                    py: 1.5,
                  }}
                >
                  <ListItemIcon>
                    <AssessmentIcon sx={{ color: "#00A859" }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={<Typography fontWeight={600}>Relatório Geral</Typography>}
                    secondary="Visão geral de todas as solicitações com filtros e gráficos" 
                  />
                </ListItemButton>
              </ListItem>
              
              <ListItem disablePadding>
                <ListItemButton 
                  onClick={() => {
                    setOpenRelatoriosDialog(false);
                    setShowConsultaAvaliacao(true);
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: alpha("#FF9800", 0.08),
                    },
                    py: 1.5,
                  }}
                >
                  <ListItemIcon>
                    <StarIcon sx={{ color: "#FF9800" }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={<Typography fontWeight={600}>Consulta de Avaliações</Typography>}
                    secondary="Análise de satisfação e desempenho por bairro" 
                  />
                </ListItemButton>
              </ListItem>
              
              <ListItem disablePadding>
                <ListItemButton 
                  onClick={() => {
                    setOpenRelatoriosDialog(false);
                    setShowGraficoRegional(true);
                  }}
                  sx={{
                    "&:hover": {
                      backgroundColor: alpha("#9C27B0", 0.08),
                    },
                    py: 1.5,
                  }}
                >
                  <ListItemIcon>
                    <BarChartIcon sx={{ color: "#9C27B0" }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={<Typography fontWeight={600}>Gráficos Regionais</Typography>}
                    secondary="Estatísticas e mapa interativo por região" 
                  />
                </ListItemButton>
              </ListItem>
            </List>
          </DialogContent>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

export default PainelControle;