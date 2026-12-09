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
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Button,
  Fab,
  alpha,
} from "@mui/material";
import {
  Assignment as AssignmentIcon,
  Search as SearchIcon,
  Logout as LogoutIcon,
  Lock as LockIcon,
} from "@mui/icons-material";
import { useAuth } from "./AuthContext";
import { useState } from "react";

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

function Home({ onNavigate }) {
  const { usuario, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    onNavigate("home");
  };

  const botoes = [
    {
      id: "formulario",
      titulo: "Criar Requisição",
      descricao: "Solicite serviços públicos de forma rápida e fácil",
      icone: <AssignmentIcon sx={{ fontSize: { xs: 40, sm: 50 } }} />,
      cor: "primary",
      acao: () => onNavigate("formulario"),
    },
    {
      id: "consulta",
      titulo: "Consultar Solicitação",
      descricao: "Acompanhe o status das suas solicitações",
      icone: <SearchIcon sx={{ fontSize: { xs: 40, sm: 50 } }} />,
      cor: "secondary",
      acao: () => onNavigate("consulta"),
    },
  ];

  const handleAdminAccess = () => {
    onNavigate("login");
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: "100vh", 
        bgcolor: "background.default",
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        position: "relative" 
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
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                component="img"
                src="/img/logo.png"
                alt="Logo"
                sx={{ width: 40, height: 40, objectFit: "contain" }}
              />
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700, 
                  background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                SAP
              </Typography>
            </Box>

            {usuario ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500 }}>
                  Olá, {usuario.nome?.split(" ")[0] || "Usuário"}
                </Typography>
                
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{
                    borderColor: "#d32f2f",
                    color: "#d32f2f",
                    borderRadius: 2,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#d32f2f",
                      backgroundColor: alpha("#d32f2f", 0.08),
                      transform: "translateY(-1px)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  Sair
                </Button>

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
                </Menu>
              </Box>
            ) : (
              <Box sx={{ width: 40 }} />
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
                    width: { xs: 140, sm: 180 },
                    height: { xs: 140, sm: 180 },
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
                    background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                    fontSize: { xs: "1.5rem", sm: "2.125rem" },
                    mb: 1,
                  }}
                >
                  SAP - Sistema de Atendimento à População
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
                  Escolha uma das opções abaixo para continuar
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
                        background: `linear-gradient(90deg, ${botao.cor === "primary" ? "#1976D2" : "#00A859"} 0%, ${botao.cor === "primary" ? "#42A5F5" : "#4CD98C"} 100%)`,
                      },
                      "&:hover": {
                        transform: "translateY(-8px)",
                        boxShadow: "0 12px 30px rgba(25, 118, 210, 0.15)",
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
                          background: `linear-gradient(135deg, ${botao.cor === "primary" ? "#1976D2" : "#00A859"} 0%, ${botao.cor === "primary" ? "#42A5F5" : "#4CD98C"} 100%)`,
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
                          color: botao.cor === "primary" ? "#1976D2" : "#008040",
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
                          background: `linear-gradient(90deg, ${botao.cor === "primary" ? "#1976D2" : "#00A859"} 0%, ${botao.cor === "primary" ? "#42A5F5" : "#4CD98C"} 100%)`,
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
                  borderRadius: 2,
                  border: "1px solid rgba(21, 101, 192, 0.1)",
                }}
              >
                <Typography variant="body2" sx={{ color: "#1565C0", fontWeight: 500, mb: 0.5 }}>
                  📍 Atendimento disponível 24 horas por dia, 7 dias por semana
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Em caso de emergências, ligue para os números de emergência da sua cidade
                </Typography>
              </Paper>
            </Box>
          </Container>
        </Box>

        <Fab
          variant="extended"
          size="small"
          onClick={handleAdminAccess}
          sx={{
            position: "fixed",
            bottom: { xs: 16, sm: 24 },
            right: { xs: 16, sm: 24 },
            background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
            color: "white",
            "&:hover": {
              background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
              transform: "scale(1.05) translateY(-2px)",
              boxShadow: "0 4px 14px rgba(25, 118, 210, 0.4)",
            },
            transition: "all 0.3s ease",
            zIndex: 1000,
            gap: 0.5,
            px: 1.5,
          }}
        >
          <LockIcon sx={{ fontSize: 20 }} />
          <Typography 
            variant="caption" 
            sx={{ 
              display: { xs: "none", sm: "inline" },
              fontWeight: 600,
              ml: 0.5
            }}
          >
            Admin
          </Typography>
        </Fab>
      </Box>
    </ThemeProvider>
  );
}

export default Home;