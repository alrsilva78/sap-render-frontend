// AdicionarUsuario.jsx - ESTILIZADO COM PADRÃO LOGIN
import { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar,
  CircularProgress,
  ThemeProvider,
  createTheme,
  InputAdornment,
  IconButton as MuiIconButton,
  alpha,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  PersonAdd as PersonAddIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";

// Tema personalizado seguindo padrão do Login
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
  
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('adminData');
    window.location.href = '/';
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  
  return response;
};

const validarCPF = (cpf) => {
  cpf = cpf.replace(/[^\d]/g, "");
  
  if (cpf.length !== 11) {
    return false;
  }
  
  if (/^(\d)\1{10}$/.test(cpf)) {
    return false;
  }
  
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let resto = 11 - (soma % 11);
  let digitoVerificador1 = resto === 10 || resto === 11 ? 0 : resto;
  
  if (digitoVerificador1 !== parseInt(cpf.charAt(9))) {
    return false;
  }
  
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpf.charAt(i)) * (11 - i);
  }
  resto = 11 - (soma % 11);
  let digitoVerificador2 = resto === 10 || resto === 11 ? 0 : resto;
  
  return digitoVerificador2 === parseInt(cpf.charAt(10));
};

function AdicionarUsuario({ onBack, onSuccess }) {
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    ativo: true,
  });
  
  const [cpfError, setCpfError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}`;

  const handleCpfChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length <= 11) {
      let valorFormatado = value;
      if (value.length > 9) {
        valorFormatado = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
      } else if (value.length > 6) {
        valorFormatado = value.replace(/(\d{3})(\d{3})(\d{3})/, "$1.$2.$3");
      } else if (value.length > 3) {
        valorFormatado = value.replace(/(\d{3})(\d{3})/, "$1.$2");
      } else if (value.length > 0) {
        valorFormatado = value.replace(/(\d{3})/, "$1");
      }
      setFormData({ ...formData, cpf: valorFormatado });
      setCpfError("");
      
      if (value.length === 11) {
        if (!validarCPF(value)) {
          setCpfError("CPF inválido. Digite um CPF válido");
        }
      }
    }
  };

  const handleTelefoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length <= 11) {
      if (value.length > 10) {
        value = value.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
      } else if (value.length > 6) {
        value = value.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
      } else if (value.length > 2) {
        value = value.replace(/(\d{2})(\d{4})/, "($1) $2");
      } else if (value.length > 0) {
        value = value.replace(/(\d{2})/, "($1");
      }
      setFormData({ ...formData, telefone: value });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSwitchChange = (e) => {
    setFormData({ ...formData, ativo: e.target.checked });
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const validateForm = () => {
    if (!formData.nome.trim()) {
      showSnackbar("Por favor, informe o nome do administrador", "error");
      return false;
    }
    
    const cpfNumeros = formData.cpf.replace(/\D/g, "");
    if (!formData.cpf || cpfNumeros.length !== 11) {
      showSnackbar("Por favor, informe um CPF válido com 11 dígitos", "error");
      return false;
    }
    
    if (!validarCPF(cpfNumeros)) {
      showSnackbar("CPF inválido. Digite um CPF válido", "error");
      return false;
    }
    
    if (!formData.telefone || formData.telefone.replace(/\D/g, "").length < 10) {
      showSnackbar("Por favor, informe um telefone válido (DDD + número)", "error");
      return false;
    }
    
    if (!formData.senha) {
      showSnackbar("Por favor, informe uma senha", "error");
      return false;
    }
    
    if (formData.senha.length < 6) {
      showSnackbar("A senha deve ter no mínimo 6 caracteres", "error");
      return false;
    }
    
    if (formData.senha !== formData.confirmarSenha) {
      showSnackbar("As senhas não coincidem", "error");
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    const dadosEnvio = {
      nome: formData.nome.trim(),
      cpf: formData.cpf.replace(/\D/g, ""),
      telefone: formData.telefone.replace(/\D/g, ""),
      email: formData.email || null,
      senha: formData.senha,
      ativo: formData.ativo,
    };
    
    try {
      console.log("Enviando requisição para:", `${API_BASE_URL}/api/administradores`);
      
      const response = await authFetch(`${API_BASE_URL}/api/administradores`, {
        method: 'POST',
        body: JSON.stringify(dadosEnvio),
      });
      
      const responseText = await response.text();
      let responseData = null;
      
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = { message: responseText };
      }
      
      if (response.status === 201 || response.status === 200) {
        console.log("Administrador cadastrado com sucesso:", responseData);
        
        showSnackbar("Administrador cadastrado com sucesso!", "success");
        
        setFormData({
          nome: "",
          cpf: "",
          telefone: "",
          email: "",
          senha: "",
          confirmarSenha: "",
          ativo: true,
        });
        setCpfError("");
        
        setTimeout(() => {
          if (onSuccess) onSuccess();
          if (onBack) onBack();
        }, 1500);
        
      } else if (response.status === 409) {
        const mensagem = responseData?.message || responseData?.error || "CPF já cadastrado no sistema";
        showSnackbar(mensagem, "error");
      } else if (response.status === 400) {
        const mensagem = responseData?.message || responseData?.error || "Dados inválidos. Verifique as informações.";
        showSnackbar(mensagem, "error");
      } else if (response.status === 401 || response.status === 403) {
        showSnackbar("Sessão expirada ou sem permissão. Recarregue a página.", "error");
      } else {
        const mensagem = responseData?.message || responseData?.error || `Erro ${response.status}`;
        throw new Error(mensagem);
      }
      
    } catch (error) {
      console.error("Erro ao cadastrar:", error);
      
      const errorMessage = error.message || String(error);
      
      if (errorMessage.includes("Token de autenticação não disponível")) {
        showSnackbar("Sessão expirada. Recarregue a página.", "error");
      } 
      else if (errorMessage.includes("CPF já cadastrado") || errorMessage.includes("duplicate")) {
        showSnackbar("Este CPF já está cadastrado no sistema. Verifique os dados.", "error");
      }
      else if (errorMessage.includes("Failed to fetch") || errorMessage.includes("NetworkError")) {
        showSnackbar("Erro de conexão com o servidor. Verifique se o backend está rodando.", "error");
      }
      else {
        showSnackbar(errorMessage || "Erro ao cadastrar administrador. Tente novamente.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ 
        minHeight: "100vh", 
        background: "linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)",
        py: { xs: 4, sm: 8 } 
      }}>
        <Container maxWidth="md" sx={{ px: { xs: 2, sm: 3 } }}>
          {/* Botão Voltar - PADRÃO IGUAL AOS OUTROS */}
          <Box sx={{ mb: 3 }}>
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
              Painel de Controle
            </Button>
          </Box>

          {/* Header com título */}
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
                Adicionar Administrador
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
                Preencha os dados abaixo para criar um novo administrador
              </Typography>
            </Paper>
          </Box>

          {/* Card do Formulário */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
              border: "1px solid rgba(21, 101, 192, 0.1)",
              bgcolor: alpha("#fff", 0.95),
              backdropFilter: "blur(5px)",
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
            }}
          >
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nome Completo"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    required
                    placeholder="Digite o nome completo"
                    variant="outlined"
                    sx={{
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
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="CPF"
                    name="cpf"
                    value={formData.cpf}
                    onChange={handleCpfChange}
                    error={!!cpfError}
                    helperText={cpfError || "Digite um CPF válido (ex: 529.982.247-25)"}
                    required
                    placeholder="000.000.000-00"
                    variant="outlined"
                    sx={{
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
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Telefone"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleTelefoneChange}
                    required
                    placeholder="(00) 00000-0000"
                    variant="outlined"
                    sx={{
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
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="E-mail"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="admin@exemplo.com"
                    variant="outlined"
                    sx={{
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
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Senha"
                    name="senha"
                    type={showPassword ? "text" : "password"}
                    value={formData.senha}
                    onChange={handleChange}
                    required
                    placeholder="Digite a senha (mínimo 6 caracteres)"
                    variant="outlined"
                    sx={{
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
                      endAdornment: (
                        <InputAdornment position="end">
                          <MuiIconButton
                            aria-label="toggle password visibility"
                            onClick={toggleShowPassword}
                            edge="end"
                            sx={{ color: "#1976D2" }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </MuiIconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Confirmar Senha"
                    name="confirmarSenha"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmarSenha}
                    onChange={handleChange}
                    required
                    placeholder="Confirme a senha"
                    variant="outlined"
                    error={formData.senha !== formData.confirmarSenha && formData.confirmarSenha !== ""}
                    helperText={
                      formData.senha !== formData.confirmarSenha && formData.confirmarSenha !== ""
                        ? "As senhas não coincidem"
                        : ""
                    }
                    sx={{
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
                      endAdornment: (
                        <InputAdornment position="end">
                          <MuiIconButton
                            aria-label="toggle password visibility"
                            onClick={toggleShowConfirmPassword}
                            edge="end"
                            sx={{ color: "#1976D2" }}
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </MuiIconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      bgcolor: alpha("#E3F2FD", 0.5),
                      borderRadius: 2,
                      border: "1px solid rgba(25, 118, 210, 0.1)",
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.ativo}
                          onChange={handleSwitchChange}
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#1976D2",
                              "&:hover": {
                                backgroundColor: alpha("#1976D2", 0.08),
                              },
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                              backgroundColor: "#1976D2",
                            },
                          }}
                        />
                      }
                      label={
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {formData.ativo ? "✅ Usuário ativo" : "⭕ Usuário inativo"}
                        </Typography>
                      }
                    />
                  </Paper>
                </Grid>
              </Grid>

              {/* Botões */}
              <Box sx={{ mt: 4, display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  onClick={onBack}
                  disabled={loading}
                  sx={{ 
                    px: 4,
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
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : <PersonAddIcon />}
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
                  {loading ? "Salvando..." : "Cadastrar"}
                </Button>
              </Box>
            </form>
          </Paper>

          {/* Rodapé informativo */}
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
                A senha deve ter no mínimo 6 caracteres | CPF deve ser válido
              </Typography>
            </Paper>
          </Box>
        </Container>

        {/* Snackbar para feedback */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%", borderRadius: 2 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

export default AdicionarUsuario;