import { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";

// Função para pegar a URL base (frontend e backend estão juntos)
const getBaseUrl = () => {
  // Se estiver no Render (produção)
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://${window.location.hostname}`;  // Mesma URL do frontend (sem porta extra)
  }
  // Se estiver no PC com React rodando na porta 3000
  return 'http://localhost:8080';
};

const BASE_URL = getBaseUrl();

function ResetarSenha({ onBack }) {
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    console.log("Token encontrado na URL:", tokenParam);
    
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setErro("Token inválido. Solicite uma nova recuperação.");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensagem("");
    setErro("");

    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não coincidem");
      setLoading(false);
      return;
    }

    if (novaSenha.length < 6) {
      setErro("A senha deve ter no mínimo 6 caracteres");
      setLoading(false);
      return;
    }

    try {
      console.log("Enviando reset para:", `${BASE_URL}/api/administradores/resetar-senha`);
      
      const response = await fetch(`${BASE_URL}/api/administradores/resetar-senha`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: token,
          novaSenha: novaSenha,
          confirmarSenha: confirmarSenha,
        }),
      });

      console.log("Status da resposta:", response.status);
      
      const contentType = response.headers.get("content-type");
      
      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || data || "Erro na requisição");
        }
        
        setMensagem(data.message || "Senha redefinida com sucesso!");
        
        setTimeout(() => {
          if (onBack) {
            onBack();
          } else {
            window.location.href = BASE_URL;
          }
        }, 3000);
      } else {
        const text = await response.text();
        
        if (!response.ok) {
          throw new Error(text || "Erro na requisição");
        }
        
        setMensagem(text || "Senha redefinida com sucesso!");
        
        setTimeout(() => {
          if (onBack) {
            onBack();
          } else {
            window.location.href = BASE_URL;
          }
        }, 3000);
      }
      
    } catch (error) {
      console.error("Erro detalhado:", error);
      setErro(error.message || "Erro ao redefinir senha. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 10 }}>
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h5" textAlign="center" gutterBottom>
            Redefinir Senha
          </Typography>

          {mensagem && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {mensagem}
            </Alert>
          )}

          {erro && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {erro}
            </Alert>
          )}

          {!erro.includes("Token") && token && (
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Nova Senha"
                type="password"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                margin="normal"
                disabled={loading}
                required
              />

              <TextField
                fullWidth
                label="Confirmar Nova Senha"
                type="password"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                margin="normal"
                disabled={loading}
                required
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{ mt: 3 }}
              >
                {loading ? <CircularProgress size={24} /> : "Redefinir Senha"}
              </Button>
            </form>
          )}

          {!token && (
            <Button
              fullWidth
              variant="text"
              onClick={onBack || (() => window.location.href = BASE_URL)}
              sx={{ mt: 2 }}
            >
              Voltar para o Login
            </Button>
          )}
        </Paper>
      </Box>
    </Container>
  );
}

export default ResetarSenha;