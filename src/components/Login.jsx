import { useState, useRef } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  InputAdornment,
  IconButton,
  alpha,
} from "@mui/material";
import {
  LockOutlined,
  PersonOutline,
  Visibility,
  VisibilityOff,
  ArrowBack,
} from "@mui/icons-material";

import { useAuth } from "./AuthContext";

function Login({ onBack, onLoginSuccess, onForgotPassword }) {
  const { login, loading } = useAuth();

  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [cpfError, setCpfError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const lock = useRef(false);

  // Função para validar CPF
  const validarCPF = (cpf) => {
    cpf = cpf.replace(/\D/g, "");
    
    if (cpf.length !== 11) return false;
    
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    
    let soma = 0;
    for (let i = 0; i < 9; i++) {
      soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let resto = 11 - (soma % 11);
    let digitoVerificador1 = resto >= 10 ? 0 : resto;
    
    if (digitoVerificador1 !== parseInt(cpf.charAt(9))) return false;
    
    soma = 0;
    for (let i = 0; i < 10; i++) {
      soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    resto = 11 - (soma % 11);
    let digitoVerificador2 = resto >= 10 ? 0 : resto;
    
    return digitoVerificador2 === parseInt(cpf.charAt(10));
  };

  const formatCpf = (value) => {
    const numbers = value.replace(/\D/g, "");
    
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const handleCpfChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setCpf(value);
    setCpfError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErro("");
    setCpfError("");

    if (cpf.length !== 11) {
      setCpfError("CPF deve conter 11 dígitos");
      return;
    }

    if (!validarCPF(cpf)) {
      setCpfError("CPF inválido");
      return;
    }

    if (senha.length === 0) {
      setErro("Por favor, digite a senha");
      return;
    }

    if (lock.current) return;
    lock.current = true;

    const result = await login(cpf, senha);

    if (!result.success) {
      setErro(result.message);
      lock.current = false;
      return;
    }

    setErro("");
    onBack?.();
    onLoginSuccess?.();
    lock.current = false;
  };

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
      <Container maxWidth="sm">
        <Paper
          elevation={8}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            background: "white",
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
          }}
        >
          {/* Header com ícone */}
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Box
              sx={{
                width: 70,
                height: 70,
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
              <LockOutlined sx={{ fontSize: 36, color: "white" }} />
            </Box>
            
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 700,
                color: "#0D47A1",
                mb: 1,
              }}
            >
              Prefeitura Municipal
            </Typography>
            
            <Typography
              variant="subtitle1"
              sx={{
                color: "#1565C0",
                fontWeight: 500,
                mb: 0.5,
              }}
            >
              Área Administrativa
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              Acesse o sistema com suas credenciais
            </Typography>
          </Box>

          {/* Mensagem de erro */}
          {erro && (
            <Box
              sx={{
                mb: 3,
                p: 1.5,
                borderRadius: 2,
                bgcolor: alpha("#f44336", 0.08),
                border: `1px solid ${alpha("#f44336", 0.2)}`,
              }}
            >
              <Typography
                color="error"
                textAlign="center"
                sx={{ fontWeight: 500, fontSize: "0.875rem" }}
              >
                {erro}
              </Typography>
            </Box>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="CPF"
              value={formatCpf(cpf)}
              onChange={handleCpfChange}
              margin="normal"
              inputProps={{ maxLength: 14 }}
              error={!!cpfError}
              helperText={cpfError}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutline sx={{ color: "#1976D2" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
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

            <TextField
              fullWidth
              label="Senha"
              type={showPassword ? "text" : "password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              margin="normal"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined sx={{ color: "#1976D2" }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 1,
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

            <Box sx={{ textAlign: "right", mt: 1, mb: 3 }}>
              <Button
                variant="text"
                size="small"
                onClick={onForgotPassword}
                sx={{
                  textTransform: "none",
                  color: "#1976D2",
                  "&:hover": {
                    backgroundColor: alpha("#1976D2", 0.08),
                  },
                  fontWeight: 500,
                }}
              >
                Esqueci minha senha?
              </Button>
            </Box>

            <Button
              fullWidth
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                mt: 1,
                mb: 2,
                py: 1.2,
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
                "&:disabled": {
                  background: alpha("#1976D2", 0.6),
                },
                transition: "all 0.3s ease",
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Entrar"}
            </Button>
          </form>

          {/* Botão Voltar - AGORA ABAIXO DO BOTÃO ENTRAR */}
          <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
            <Button
              onClick={onBack}
              startIcon={<ArrowBack />}
              variant="outlined"
              fullWidth
              sx={{
                py: 1,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 500,
                borderColor: "#1976D2",
                color: "#1976D2",
                "&:hover": {
                  borderColor: "#1565C0",
                  backgroundColor: alpha("#1976D2", 0.08),
                  transform: "translateX(-4px)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Voltar
            </Button>
          </Box>

          {/* Rodapé institucional */}
          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              Sistema de Gestão Administrativa
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default Login;