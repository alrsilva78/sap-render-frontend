import { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  InputAdornment,
  alpha,
} from "@mui/material";
import {
  EmailOutlined,
  PersonOutline,
  ArrowBack,
  HelpOutline,
} from "@mui/icons-material";

// Função para pegar a URL correta da API
const getApiUrl = () => {
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://${window.location.hostname}`;  // URL dinâmica
  }
  return 'http://localhost:8080';
};

const API_BASE_URL = getApiUrl();

function EsqueciSenha({ onBack }) {
  const [cpf, setCpf] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const formatCpf = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  };

  const handleCpfChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setCpf(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensagem("");
    setErro("");

    if (cpf.length !== 11) {
      setErro("CPF inválido");
      setLoading(false);
      return;
    }

    try {
      console.log("API URL:", API_BASE_URL);
      console.log(
        "Enviando para:",
        `${API_BASE_URL}/api/administradores/recuperar-senha`,
      );

      const response = await fetch(
        `${API_BASE_URL}/api/administradores/recuperar-senha`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ cpf: cpf }),
        },
      );

      console.log("Status da resposta:", response.status);

      // Verifica o tipo de conteúdo da resposta
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || data || "Erro na requisição");
        }

        setMensagem(data.message || "Email enviado com sucesso!");
        setCpf("");
      } else {
        // Resposta em texto (fallback)
        const text = await response.text();

        if (!response.ok) {
          throw new Error(text || "Erro na requisição");
        }

        setMensagem(text || "Email enviado com sucesso!");
        setCpf("");
      }
    } catch (error) {
      console.error("Erro detalhado:", error);
      setErro(
        error.message || "Erro ao tentar recuperar senha. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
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
        <Box sx={{ position: "relative" }}>
          {/* Botão Voltar estilizado */}
          <Button
            onClick={onBack}
            startIcon={<ArrowBack />}
            sx={{
              position: "absolute",
              top: -60,
              left: 0,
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
            Voltar para o Login
          </Button>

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
                  background:
                    "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
                }}
              >
                <HelpOutline sx={{ fontSize: 36, color: "white" }} />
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
                Recuperar Senha
              </Typography>

              <Typography
                variant="subtitle1"
                sx={{
                  color: "#1565C0",
                  fontWeight: 500,
                  mb: 0.5,
                }}
              >
                Esqueceu sua senha?
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Informe seu CPF para receber as instruções
              </Typography>
            </Box>

            {/* Mensagem de sucesso */}
            {mensagem && (
              <Alert
                severity="success"
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: alpha("#4caf50", 0.08),
                  "& .MuiAlert-icon": {
                    color: "#4caf50",
                  },
                }}
              >
                {mensagem}
              </Alert>
            )}

            {/* Mensagem de erro */}
            {erro && (
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: alpha("#f44336", 0.08),
                  "& .MuiAlert-icon": {
                    color: "#f44336",
                  },
                }}
              >
                {erro}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              {/* Box de instrução */}
              <Box
                sx={{
                  p: 2,
                  mb: 3,
                  borderRadius: 2,
                  backgroundColor: alpha("#1976D2", 0.04),
                  border: `1px solid ${alpha("#1976D2", 0.1)}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <EmailOutlined sx={{ color: "#1976D2", fontSize: 20 }} />
                <Typography variant="body2" color="text.secondary">
                  Enviaremos um link de recuperação para o email cadastrado
                </Typography>
              </Box>

              <TextField
                fullWidth
                label="CPF"
                value={formatCpf(cpf)}
                onChange={handleCpfChange}
                margin="normal"
                inputProps={{ maxLength: 14 }}
                disabled={loading}
                required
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

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  mt: 2,
                  mb: 2,
                  py: 1.2,
                  borderRadius: 2,
                  background:
                    "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: 600,
                  boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
                  },
                  "&:disabled": {
                    background: alpha("#1976D2", 0.6),
                  },
                  transition: "all 0.3s ease",
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Enviar Link de Recuperação"
                )}
              </Button>

              {/* Botão de voltar alternativo (mobile) */}
              <Button
                fullWidth
                variant="text"
                onClick={onBack}
                sx={{
                  mt: 1,
                  textTransform: "none",
                  color: "#666",
                  "&:hover": {
                    backgroundColor: alpha("#1976D2", 0.08),
                    color: "#1976D2",
                  },
                }}
              >
                Voltar para o Login
              </Button>

              {/* Rodapé institucional */}
              <Box sx={{ mt: 3, textAlign: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Sistema de Gestão Administrativa
                </Typography>
              </Box>
            </form>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}

export default EsqueciSenha;
