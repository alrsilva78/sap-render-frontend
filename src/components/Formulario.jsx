// Formulario.jsx - Versão com estilização padronizada seguindo o padrão do Login
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  InputAdornment,
  FormHelperText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useMediaQuery,
  ImageList,
  ImageListItem,
  IconButton,
  alpha,
} from "@mui/material";
import {
  Person as PersonIcon,
  Badge as BadgeIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Message as MessageIcon,
  AttachFile as AttachFileIcon,
  Image as ImageIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  LockOutlined,
} from "@mui/icons-material";
import { useAuth } from "./AuthContext";

// Função para validar CPF
const validarCPF = (cpf) => {
  cpf = cpf.replace(/[^\d]/g, "");
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let resto = 11 - (soma % 11);
  let digitoVerificador1 = resto === 10 || resto === 11 ? 0 : resto;
  if (digitoVerificador1 !== parseInt(cpf.charAt(9))) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpf.charAt(i)) * (11 - i);
  }
  resto = 11 - (soma % 11);
  let digitoVerificador2 = resto === 10 || resto === 11 ? 0 : resto;
  return digitoVerificador2 === parseInt(cpf.charAt(10));
};

// Função para formatar CPF
const formatarCPF = (cpf) => {
  if (!cpf) return "";
  const numeros = cpf.toString().replace(/\D/g, "");
  if (numeros.length === 0) return "";
  // Limita a 11 dígitos
  const numerosLimitados = numeros.slice(0, 11);
  if (numerosLimitados.length <= 3) return numerosLimitados;
  if (numerosLimitados.length <= 6)
    return numerosLimitados.replace(/(\d{3})(\d)/, "$1.$2");
  if (numerosLimitados.length <= 9)
    return numerosLimitados.replace(/(\d{3})(\d{3})(\d)/, "$1.$2.$3");
  return numerosLimitados.replace(/(\d{3})(\d{3})(\d{3})(\d)/, "$1.$2.$3-$4");
};

// Extensões de imagem permitidas
const EXTENSOES_PERMITIDAS = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/heic",
  "image/heif",
];
const EXTENSOES_ACEITAS = ".jpg,.jpeg,.png,.heic,.heif";

function Formulario({ onBack }) {
  const { usuario } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    email: "",
    telefone: "",
    cep: "",
    endereco: "",
    bairro: "",
    municipio: "",
    tipo: "iluminacao",
    comentarioUsuario: "",
  });
  const [arquivosImagem, setArquivosImagem] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [arquivoErro, setArquivoErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);
  const topRef = useRef(null);
  const cepTimeoutRef = useRef(null);
  const isMobile = useMediaQuery("(max-width:600px)");

  const steps = ["Dados Pessoais", "Endereço", "Solicitação"];

  // Preencher dados do usuário automaticamente quando logado via Keycloak
  useEffect(() => {
    if (usuario && usuario.cpf) {
      const cpfFormatado = formatarCPF(usuario.cpf);
      setFormData((prev) => ({
        ...prev,
        cpf: cpfFormatado,
        nome: usuario.nome || prev.nome,
        email: usuario.email || prev.email,
      }));
    }
  }, [usuario]);

  // Scroll para o topo quando mudar de etapa
  useEffect(() => {
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeStep]);

  // Cleanup previews ao desmontar
  useEffect(() => {
    return () => {
      previews.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      if (cepTimeoutRef.current) {
        clearTimeout(cepTimeoutRef.current);
      }
    };
  }, [previews]);

  const tiposSolicitacao = [
    {
      value: "iluminacao",
      label: "💡 Iluminação pública",
      description: "Solicitar reparo ou instalação de iluminação pública",
    },
    {
      value: "poda",
      label: "🌳 Poda de árvore",
      description: "Solicitar poda de árvores em vias públicas",
    },
    {
      value: "tapa_buraco",
      label: "🕳️ Tapa buraco",
      description: "Solicitar reparo de buracos em vias públicas",
    },
    {
      value: "asfalto",
      label: "🛣️ Asfalto",
      description: "Solicitar serviços de asfaltamento",
    },
    {
      value: "coleta_lixo",
      label: "🗑️ Coleta de lixo",
      description: "Solicitar coleta de lixo e entulho",
    },
    {
      value: "saneamento",
      label: "🚰 Saneamento",
      description: "Solicitar serviços de saneamento básico",
    },
  ];

  // Função para buscar CEP na API ViaCEP
  const buscarCep = async (cep) => {
    const cepLimpo = cep.replace(/\D/g, "");
    if (cepLimpo.length !== 8) return;

    setBuscandoCep(true);
    try {
      const response = await axios.get(
        `https://viacep.com.br/ws/${cepLimpo}/json/`,
      );
      if (response.data.erro) {
        setMensagem({
          type: "warning",
          text: "CEP não encontrado. Verifique o número digitado.",
        });
        setTimeout(() => setMensagem({ type: "", text: "" }), 5000);
        return;
      }

      const enderecoEncontrado = response.data;
      setFormData((prev) => ({
        ...prev,
        endereco: enderecoEncontrado.logradouro || "",
        bairro: enderecoEncontrado.bairro || "",
        municipio: enderecoEncontrado.localidade || "",
      }));

      setErrors((prev) => ({
        ...prev,
        endereco: "",
        bairro: "",
        municipio: "",
      }));
      setMensagem({
        type: "success",
        text: `CEP encontrado! Endereço preenchido automaticamente.`,
      });
      setTimeout(() => setMensagem({ type: "", text: "" }), 4000);
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      setMensagem({
        type: "error",
        text: "Erro ao buscar CEP. Tente novamente.",
      });
      setTimeout(() => setMensagem({ type: "", text: "" }), 5000);
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleChange = (field) => (event) => {
    let value = event.target.value;

    if (field === "cpf") {
      // Remove tudo que não é número e limita a 11 dígitos
      const apenasNumeros = value.replace(/\D/g, "").slice(0, 11);
      // Aplica a formatação
      value = formatarCPF(apenasNumeros);
    }

    if (field === "telefone") {
      value = value
        .replace(/\D/g, "")
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2")
        .slice(0, 15);
    } else if (field === "cep") {
      value = value
        .replace(/\D/g, "")
        .replace(/(\d{5})(\d)/, "$1-$2")
        .slice(0, 9);
      if (cepTimeoutRef.current) clearTimeout(cepTimeoutRef.current);
      cepTimeoutRef.current = setTimeout(() => {
        if (value.replace(/\D/g, "").length === 8) buscarCep(value);
      }, 800);
    } else if (field === "comentarioUsuario") {
      if (value.length <= 200) {
        setFormData((prev) => ({ ...prev, [field]: value }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleArquivosChange = (event) => {
    const files = Array.from(event.target.files);
    setArquivoErro("");

    if (files.length === 0) return;

    if (arquivosImagem.length + files.length > 3) {
      setArquivoErro(
        `Máximo de 3 arquivos permitidos. Você já tem ${arquivosImagem.length} arquivo(s).`,
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const novosArquivos = [];
    const novosPreviews = [];
    let erroEncontrado = false;

    for (const file of files) {
      if (!EXTENSOES_PERMITIDAS.includes(file.type.toLowerCase())) {
        setArquivoErro(
          `Arquivo "${file.name}" não é suportado. Use apenas JPEG, PNG ou HEIC.`,
        );
        erroEncontrado = true;
        break;
      }

      if (file.size > 10 * 1024 * 1024) {
        setArquivoErro(`Arquivo "${file.name}" excede 10MB.`);
        erroEncontrado = true;
        break;
      }

      novosArquivos.push(file);
      const previewUrl = URL.createObjectURL(file);
      novosPreviews.push(previewUrl);
    }

    if (!erroEncontrado && novosArquivos.length > 0) {
      setArquivosImagem((prev) => [...prev, ...novosArquivos]);
      setPreviews((prev) => [...prev, ...novosPreviews]);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removerArquivo = (index) => {
    if (previews[index]) {
      URL.revokeObjectURL(previews[index]);
    }

    setArquivosImagem((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
    setArquivoErro("");
  };

  const abrirPreview = (url) => {
    setPreviewUrl(url);
    setPreviewOpen(true);
  };

  const fecharPreview = () => {
    setPreviewOpen(false);
    setPreviewUrl("");
  };

  const validateStep = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!formData.nome.trim()) newErrors.nome = "Nome é obrigatório";
      if (!formData.cpf.trim()) newErrors.cpf = "CPF é obrigatório";
      else if (!validarCPF(formData.cpf)) newErrors.cpf = "CPF inválido";
      if (!formData.email.trim()) newErrors.email = "E-mail é obrigatório";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        newErrors.email = "E-mail inválido";
      const telefoneLimpo = formData.telefone.replace(/\D/g, "");
      if (!formData.telefone.trim())
        newErrors.telefone = "Telefone é obrigatório";
      else if (telefoneLimpo.length !== 11)
        newErrors.telefone = "Telefone inválido. Use (99) 99999-9999";
    }
    if (activeStep === 1) {
      if (!formData.cep.trim()) newErrors.cep = "CEP é obrigatório";
      if (!formData.endereco.trim())
        newErrors.endereco = "Endereço é obrigatório";
      if (!formData.bairro.trim()) newErrors.bairro = "Bairro é obrigatório";
      if (!formData.municipio.trim())
        newErrors.municipio = "Município é obrigatório";
    }
    if (activeStep === 2) {
      if (!formData.tipo) newErrors.tipo = "Tipo de solicitação é obrigatório";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleOpenConfirmDialog = () => {
    if (validateStep()) setOpenConfirmDialog(true);
  };

  const handleCloseConfirmDialog = () => {
    setOpenConfirmDialog(false);
  };

  const handleOpenCancelDialog = () => {
    setOpenCancelDialog(true);
  };

  const handleCloseCancelDialog = () => {
    setOpenCancelDialog(false);
  };

  const handleCancel = () => {
    setOpenCancelDialog(false);
    setActiveStep(0);
    setFormData((prev) => ({
      ...prev,
      nome: "",
      cpf: "",
      email: "",
      telefone: "",
      cep: "",
      endereco: "",
      bairro: "",
      municipio: "",
      tipo: "iluminacao",
      comentarioUsuario: "",
    }));

    previews.forEach((url) => URL.revokeObjectURL(url));
    setArquivosImagem([]);
    setPreviews([]);
    setArquivoErro("");
    setErrors({});
    setMensagem({ type: "", text: "" });

    setMensagem({
      type: "info",
      text: "Solicitação cancelada. O formulário foi limpo.",
    });

    setTimeout(() => {
      setMensagem({ type: "", text: "" });
    }, 5000);
  };

  const handleSubmit = async () => {
    setOpenConfirmDialog(false);
    setLoading(true);
    setMensagem({ type: "", text: "" });

    try {
      const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:8080' 
    : '');
      const formDataToSend = new FormData();
      formDataToSend.append("solicitacao", JSON.stringify(formData));

      arquivosImagem.forEach((arquivo, index) => {
        formDataToSend.append(`arquivo_${index}`, arquivo);
      });
      formDataToSend.append(
        "quantidade_arquivos",
        arquivosImagem.length.toString(),
      );

      const response = await axios.post(
        `${API_BASE_URL}/home/solicitacoes`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 60000,
        },
      );

      setMensagem({
        type: "success",
        text: `✅ Solicitação enviada com sucesso! Protocolo: ${response.data.protocolo}`,
      });
      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        setActiveStep(0);
        setFormData((prev) => ({
          ...prev,
          nome: "",
          cpf: "",
          email: "",
          telefone: "",
          cep: "",
          endereco: "",
          bairro: "",
          municipio: "",
          tipo: "iluminacao",
          comentarioUsuario: "",
        }));

        previews.forEach((url) => URL.revokeObjectURL(url));
        setArquivosImagem([]);
        setPreviews([]);
        setArquivoErro("");
        setMensagem({ type: "", text: "" });
        setErrors({});
        setLoading(false);
      }, 10000);
    } catch (error) {
      console.error("Erro ao enviar:", error);
      let errorMsg = "❌ Erro ao enviar solicitação. Tente novamente.";
      if (error.response && error.response.data) {
        errorMsg = `❌ ${error.response.data}`;
      } else if (error.code === "ECONNABORTED") {
        errorMsg =
          "❌ Tempo limite excedido. Tente novamente com menos imagens.";
      }
      setMensagem({ type: "error", text: errorMsg });
      setLoading(false);
    }
  };

  const cpfNumeros = formData.cpf ? formData.cpf.replace(/[^\d]/g, "") : "";
  const cpfValido = cpfNumeros.length === 11 && validarCPF(cpfNumeros);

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
      {/* Dialog de Preview */}
      <Dialog
        open={previewOpen}
        onClose={fecharPreview}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6">Pré-visualização da imagem</Typography>
          <IconButton onClick={fecharPreview}>
            <CancelIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: "center" }}>
            <img
              src={previewUrl}
              alt="Pré-visualização"
              style={{
                maxWidth: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>

      <Container maxWidth="md" sx={{ px: { xs: 1, sm: 2 } }}>
        <Box sx={{ position: "relative" }}>
          {/* Botão Voltar estilizado igual ao Login */}
          <Button
            onClick={onBack}
            startIcon={<ArrowBackIcon />}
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
            Voltar ao início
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
            {/* Header com ícone - igual ao Login */}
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
                Portal do Cidadão
              </Typography>

              <Typography
                variant="subtitle1"
                sx={{
                  color: "#1565C0",
                  fontWeight: 500,
                  mb: 0.5,
                }}
              >
                Solicitação de Serviços Públicos
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Preencha o formulário para abrir sua solicitação
              </Typography>
            </Box>

            {/* Stepper estilizado */}
            {!showSuccess && (
              <Stepper
                activeStep={activeStep}
                alternativeLabel
                sx={{
                  mb: 4,
                  "& .MuiStepLabel-label": {
                    fontSize: { xs: "0.7rem", sm: "0.875rem" },
                    fontWeight: 500,
                  },
                  "& .MuiStepIcon-root.Mui-active": {
                    color: "#1976D2",
                  },
                  "& .MuiStepIcon-root.Mui-completed": {
                    color: "#4CAF50",
                  },
                  overflowX: "auto",
                }}
              >
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
            )}

            {/* Loading - estilo elegante */}
            {loading && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 8,
                }}
              >
                <CircularProgress size={60} sx={{ color: "#1976D2" }} />
                <Typography sx={{ mt: 2, color: "#1565C0", fontWeight: 500 }}>
                  Enviando sua solicitação...
                </Typography>
              </Box>
            )}

            {/* Messages - estilizadas */}
            {mensagem.text && !showSuccess && !loading && (
              <Alert
                severity={
                  mensagem.type === "success"
                    ? "success"
                    : mensagem.type === "info"
                      ? "info"
                      : "error"
                }
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  "& .MuiAlert-icon": {
                    alignItems: "center",
                  },
                }}
                onClose={() => setMensagem({ type: "", text: "" })}
              >
                {mensagem.text}
              </Alert>
            )}

            {/* Success Screen */}
            {showSuccess && (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    margin: "0 auto",
                    mb: 2,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 48, color: "white" }} />
                </Box>
                <Typography
                  variant="h5"
                  gutterBottom
                  sx={{ color: "#0D47A1", fontWeight: 600 }}
                >
                  Solicitação Enviada!
                </Typography>
                <Typography
                  variant="body1"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  {mensagem.text}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Redirecionando para o início em 10 segundos...
                </Typography>
                <CircularProgress size={30} sx={{ mt: 3, color: "#1976D2" }} />
              </Box>
            )}

            {/* Form */}
            {!loading && !showSuccess && (
              <form>
                {/* Step 0 - Dados Pessoais */}
                {activeStep === 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: { xs: 2, sm: 3 },
                    }}
                  >
                    <TextField
                      fullWidth
                      label="Nome completo"
                      value={formData.nome}
                      onChange={handleChange("nome")}
                      required
                      error={!!errors.nome}
                      helperText={errors.nome}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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
                    <TextField
                      fullWidth
                      label="CPF"
                      value={formData.cpf}
                      onChange={handleChange("cpf")}
                      required
                      placeholder="000.000.000-00"
                      error={!!errors.cpf}
                      helperText={
                        errors.cpf ||
                        (cpfValido && formData.cpf ? "✓ CPF válido" : "")
                      }
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BadgeIcon
                              sx={{
                                color:
                                  cpfValido && formData.cpf
                                    ? "#4CAF50"
                                    : "#1976D2",
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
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
                    <TextField
                      fullWidth
                      label="E-mail"
                      type="email"
                      value={formData.email}
                      onChange={handleChange("email")}
                      required
                      error={!!errors.email}
                      helperText={errors.email}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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
                    <TextField
                      fullWidth
                      label="Telefone"
                      value={formData.telefone}
                      onChange={handleChange("telefone")}
                      required
                      placeholder="(00) 00000-0000"
                      error={!!errors.telefone}
                      helperText={errors.telefone}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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
                  </Box>
                )}

                {/* Step 1 - Endereço */}
                {activeStep === 1 && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: { xs: 2, sm: 3 },
                    }}
                  >
                    <TextField
                      fullWidth
                      label="CEP"
                      value={formData.cep}
                      onChange={handleChange("cep")}
                      required
                      placeholder="00000-000"
                      error={!!errors.cep}
                      helperText={
                        errors.cep ||
                        (buscandoCep ? "Buscando endereço..." : "")
                      }
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            {buscandoCep ? (
                              <CircularProgress
                                size={20}
                                sx={{ color: "#1976D2" }}
                              />
                            ) : (
                              <SearchIcon sx={{ color: "#1976D2" }} />
                            )}
                          </InputAdornment>
                        ),
                      }}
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
                    <TextField
                      fullWidth
                      label="Endereço"
                      value={formData.endereco}
                      onChange={handleChange("endereco")}
                      required
                      error={!!errors.endereco}
                      helperText={errors.endereco}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <HomeIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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
                    <TextField
                      fullWidth
                      label="Bairro"
                      value={formData.bairro}
                      onChange={handleChange("bairro")}
                      required
                      error={!!errors.bairro}
                      helperText={errors.bairro}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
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
                    <TextField
                      fullWidth
                      label="Município"
                      value={formData.municipio}
                      onChange={handleChange("municipio")}
                      required
                      error={!!errors.municipio}
                      helperText={errors.municipio}
                      variant="outlined"
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <BusinessIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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
                  </Box>
                )}

                {/* Step 2 - Solicitação */}
                {activeStep === 2 && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: { xs: 2, sm: 3 },
                      pb: { xs: 8, sm: 0 },
                    }}
                  >
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{ mb: 2, fontWeight: 600, color: "#0D47A1" }}
                      >
                        Tipo de solicitação
                      </Typography>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "repeat(2, 1fr)",
                            sm: "repeat(3, 1fr)",
                          },
                          gap: 2,
                        }}
                      >
                        {tiposSolicitacao.map((tipo) => (
                          <Paper
                            key={tipo.value}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                tipo: tipo.value,
                              }))
                            }
                            elevation={0}
                            sx={{
                              cursor: "pointer",
                              border:
                                formData.tipo === tipo.value
                                  ? "2px solid #1976D2"
                                  : "1px solid #E0E0E0",
                              bgcolor:
                                formData.tipo === tipo.value
                                  ? alpha("#1976D2", 0.05)
                                  : "#FFFFFF",
                              transition: "all 0.3s ease",
                              borderRadius: 2,
                              "&:hover": {
                                transform: "translateY(-2px)",
                                boxShadow:
                                  "0 4px 12px rgba(25, 118, 210, 0.15)",
                                borderColor: "#1976D2",
                              },
                            }}
                          >
                            <Box
                              sx={{
                                textAlign: "center",
                                py: 3,
                                px: 1,
                              }}
                            >
                              <Typography variant="h4" sx={{ mb: 1 }}>
                                {tipo.label.split(" ")[0]}
                              </Typography>

                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  color:
                                    formData.tipo === tipo.value
                                      ? "#1976D2"
                                      : "#333",
                                }}
                              >
                                {tipo.label.replace(/^(\S+)\s/, "")}
                              </Typography>
                            </Box>
                          </Paper>
                        ))}
                      </Box>

                      {errors.tipo && (
                        <FormHelperText error sx={{ mt: 1 }}>
                          {errors.tipo}
                        </FormHelperText>
                      )}
                    </Box>

                    <TextField
                      fullWidth
                      label="Comentário (opcional)"
                      value={formData.comentarioUsuario}
                      onChange={handleChange("comentarioUsuario")}
                      placeholder="Descreva detalhes adicionais sobre sua solicitação..."
                      multiline
                      rows={4}
                      variant="outlined"
                      helperText={`${formData.comentarioUsuario.length}/200 caracteres`}
                      size={isMobile ? "small" : "medium"}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MessageIcon sx={{ color: "#1976D2" }} />
                          </InputAdornment>
                        ),
                      }}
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

                    {/* Área de upload de imagens */}
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        bgcolor: alpha("#1976D2", 0.02),
                        borderRadius: 2,
                        borderColor: alpha("#1976D2", 0.2),
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          color: "#0D47A1",
                        }}
                      >
                        <ImageIcon fontSize="small" sx={{ color: "#1976D2" }} />
                        Anexar imagens (máximo 3 arquivos)
                      </Typography>
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        display="block"
                        gutterBottom
                      >
                        Formatos aceitos: JPEG, PNG, HEIC. Máximo 10MB por
                        arquivo.
                      </Typography>

                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<AttachFileIcon />}
                        sx={{
                          mt: 1,
                          mb: 2,
                          borderColor: "#1976D2",
                          color: "#1976D2",
                          borderRadius: 2,
                          textTransform: "none",
                          "&:hover": {
                            borderColor: "#1565C0",
                            backgroundColor: alpha("#1976D2", 0.04),
                          },
                        }}
                        size={isMobile ? "small" : "medium"}
                        disabled={arquivosImagem.length >= 3}
                      >
                        {arquivosImagem.length >= 3
                          ? "Limite de 3 arquivos atingido"
                          : "Selecionar imagens"}
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept={EXTENSOES_ACEITAS}
                          onChange={handleArquivosChange}
                          style={{ display: "none" }}
                          multiple
                          disabled={arquivosImagem.length >= 3}
                        />
                      </Button>

                      {arquivoErro && (
                        <Alert
                          severity="error"
                          sx={{ mt: 1, mb: 2, borderRadius: 2 }}
                          icon={<WarningIcon />}
                        >
                          {arquivoErro}
                        </Alert>
                      )}

                      {/* Galeria de imagens */}
                      {previews.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography
                            variant="body2"
                            gutterBottom
                            sx={{ color: "#1565C0", fontWeight: 500 }}
                          >
                            {previews.length} de 3 imagem(s) selecionada(s):
                          </Typography>
                          <ImageList
                            cols={isMobile ? 2 : 3}
                            gap={8}
                            sx={{ mt: 1 }}
                          >
                            {previews.map((preview, index) => (
                              <ImageListItem
                                key={index}
                                sx={{ position: "relative" }}
                              >
                                <img
                                  src={preview}
                                  alt={`Preview ${index + 1}`}
                                  loading="lazy"
                                  style={{
                                    width: "100%",
                                    height: 120,
                                    objectFit: "cover",
                                    borderRadius: 8,
                                    cursor: "pointer",
                                  }}
                                  onClick={() => abrirPreview(preview)}
                                />
                                <IconButton
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 4,
                                    right: 4,
                                    bgcolor: "rgba(0,0,0,0.6)",
                                    color: "white",
                                    "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
                                  }}
                                  onClick={() => removerArquivo(index)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    bottom: 4,
                                    right: 4,
                                    bgcolor: "rgba(0,0,0,0.6)",
                                    color: "white",
                                    "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
                                  }}
                                  onClick={() => abrirPreview(preview)}
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </ImageListItem>
                            ))}
                          </ImageList>
                        </Box>
                      )}
                    </Paper>

                    {/* Summary Card */}
                    <Card
                      elevation={0}
                      sx={{
                        mt: 2,
                        bgcolor: alpha("#1976D2", 0.03),
                        borderRadius: 2,
                        border: `1px solid ${alpha("#1976D2", 0.15)}`,
                      }}
                    >
                      <CardContent>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: "#1976D2", fontWeight: 600, mb: 1 }}
                        >
                          Resumo da solicitação
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            wordBreak: "break-word",
                            whiteSpace: "normal",
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            color: "#4A5568",
                          }}
                        >
                          <strong style={{ color: "#0D47A1" }}>Tipo:</strong>{" "}
                          {
                            tiposSolicitacao.find(
                              (t) => t.value === formData.tipo,
                            )?.label
                          }
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            mt: 1,
                            wordBreak: "break-word",
                            whiteSpace: "normal",
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            color: "#4A5568",
                          }}
                        >
                          <strong style={{ color: "#0D47A1" }}>
                            Solicitante:
                          </strong>{" "}
                          {formData.nome}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            wordBreak: "break-word",
                            whiteSpace: "normal",
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            color: "#4A5568",
                          }}
                        >
                          <strong style={{ color: "#0D47A1" }}>E-mail:</strong>{" "}
                          {formData.email}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            wordBreak: "break-word",
                            whiteSpace: "normal",
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            color: "#4A5568",
                          }}
                        >
                          <strong style={{ color: "#0D47A1" }}>
                            Telefone:
                          </strong>{" "}
                          {formData.telefone}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            wordBreak: "break-word",
                            whiteSpace: "normal",
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            color: "#4A5568",
                          }}
                        >
                          <strong style={{ color: "#0D47A1" }}>
                            Endereço:
                          </strong>{" "}
                          {formData.endereco}, {formData.bairro} -{" "}
                          {formData.municipio}
                        </Typography>
                        {previews.length > 0 && (
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 1,
                              wordBreak: "break-word",
                              whiteSpace: "normal",
                              fontSize: { xs: "0.75rem", sm: "0.875rem" },
                              color: "#4A5568",
                            }}
                          >
                            <strong style={{ color: "#0D47A1" }}>
                              📎 Anexos:
                            </strong>{" "}
                            {previews.length} imagem(ns)
                          </Typography>
                        )}
                        {formData.comentarioUsuario && (
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 2,
                              wordBreak: "break-word",
                              whiteSpace: "normal",
                              fontSize: { xs: "0.75rem", sm: "0.875rem" },
                              color: "#4A5568",
                            }}
                          >
                            <strong style={{ color: "#0D47A1" }}>
                              📝 Comentário:
                            </strong>
                            <br />
                            {formData.comentarioUsuario}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Box>
                )}

                {/* Navigation Buttons - Versão Desktop */}
                {!isMobile && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mt: 4,
                    }}
                  >
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Button
                        onClick={handleOpenCancelDialog}
                        variant="outlined"
                        sx={{
                          borderColor: "#f44336",
                          color: "#f44336",
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 600,
                          px: 3,
                          "&:hover": {
                            borderColor: "#d32f2f",
                            backgroundColor: alpha("#f44336", 0.04),
                          },
                        }}
                        startIcon={<CancelIcon />}
                      >
                        Encerrar
                      </Button>
                      <Button
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        variant="outlined"
                        sx={{
                          borderColor: "#1976D2",
                          color: "#1976D2",
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 600,
                          px: 4,
                          "&:hover": {
                            borderColor: "#1565C0",
                            backgroundColor: alpha("#1976D2", 0.04),
                          },
                        }}
                      >
                        Voltar
                      </Button>
                    </Box>
                    {activeStep === steps.length - 1 ? (
                      <Button
                        onClick={handleOpenConfirmDialog}
                        variant="contained"
                        sx={{
                          px: 4,
                          background:
                            "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 600,
                          boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
                          "&:hover": {
                            background:
                              "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                            transform: "translateY(-1px)",
                            boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        Enviar Solicitação
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        sx={{
                          px: 4,
                          background:
                            "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 600,
                          boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
                          "&:hover": {
                            background:
                              "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                            transform: "translateY(-1px)",
                            boxShadow: "0 4px 12px rgba(25, 118, 210, 0.4)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        Próximo
                      </Button>
                    )}
                  </Box>
                )}
              </form>
            )}
          </Paper>
        </Box>
      </Container>

      {/* Navigation Buttons - Versão Mobile (Floating) */}
      {isMobile && !loading && !showSuccess && (
        <Box
          sx={{
            position: "fixed",
            bottom: 16,
            left: 16,
            right: 16,
            display: "flex",
            gap: 1,
            zIndex: 1000,
          }}
        >
          <Button
            onClick={handleOpenCancelDialog}
            variant="outlined"
            startIcon={<CancelIcon />}
            sx={{
              flex: 1,
              bgcolor: "white",
              boxShadow: 3,
              py: 1.5,
              fontSize: "0.75rem",
              borderColor: "#f44336",
              color: "#f44336",
              borderRadius: 2,
              "&:hover": {
                borderColor: "#d32f2f",
                backgroundColor: alpha("#f44336", 0.04),
              },
            }}
            size="large"
          >
            Sair
          </Button>

          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
            sx={{
              flex: 1,
              bgcolor: "white",
              boxShadow: 3,
              py: 1.5,
              fontSize: "0.75rem",
              display: activeStep === 0 ? "none" : "flex",
              borderColor: "#1976D2",
              color: "#1976D2",
              borderRadius: 2,
              "&:hover": {
                borderColor: "#1565C0",
                backgroundColor: alpha("#1976D2", 0.04),
              },
            }}
            size="large"
          >
            Voltar
          </Button>

          {activeStep === steps.length - 1 ? (
            <Button
              onClick={handleOpenConfirmDialog}
              variant="contained"
              sx={{
                flex: activeStep === 0 ? 2 : 1,
                boxShadow: 3,
                py: 1.5,
                fontSize: "0.75rem",
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                },
              }}
              size="large"
            >
              Enviar
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              sx={{
                flex: activeStep === 0 ? 2 : 1,
                boxShadow: 3,
                py: 1.5,
                fontSize: "0.75rem",
                background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
                },
              }}
              size="large"
            >
              Próximo
            </Button>
          )}
        </Box>
      )}

      {/* Confirm Dialog - Envio */}
      <Dialog
        open={openConfirmDialog}
        onClose={handleCloseConfirmDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningIcon sx={{ color: "#ff9800" }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Confirmar envio
          </Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText component="div">
            <Typography variant="body1" gutterBottom>
              Tem certeza que deseja enviar esta solicitação?
            </Typography>
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: alpha("#1976D2", 0.05),
                borderRadius: 2,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ color: "#1976D2", fontWeight: 600, mb: 1 }}
              >
                Resumo da solicitação:
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                  color: "#4A5568",
                }}
              >
                <strong style={{ color: "#0D47A1" }}>Tipo:</strong>{" "}
                {tiposSolicitacao.find((t) => t.value === formData.tipo)?.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  mt: 1,
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                  color: "#4A5568",
                }}
              >
                <strong style={{ color: "#0D47A1" }}>Solicitante:</strong>{" "}
                {formData.nome}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                  color: "#4A5568",
                }}
              >
                <strong style={{ color: "#0D47A1" }}>E-mail:</strong>{" "}
                {formData.email}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                  color: "#4A5568",
                }}
              >
                <strong style={{ color: "#0D47A1" }}>Telefone:</strong>{" "}
                {formData.telefone}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                  color: "#4A5568",
                }}
              >
                <strong style={{ color: "#0D47A1" }}>Endereço:</strong>{" "}
                {formData.endereco}, {formData.bairro} - {formData.municipio}
              </Typography>
              {previews.length > 0 && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    wordBreak: "break-word",
                    whiteSpace: "normal",
                    color: "#4A5568",
                  }}
                >
                  <strong style={{ color: "#0D47A1" }}>📎 Anexos:</strong>{" "}
                  {previews.length} imagem(ns)
                </Typography>
              )}
              {formData.comentarioUsuario && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: 2,
                    wordBreak: "break-word",
                    whiteSpace: "normal",
                    color: "#4A5568",
                  }}
                >
                  <strong style={{ color: "#0D47A1" }}>📝 Comentário:</strong>
                  <br />
                  {formData.comentarioUsuario}
                </Typography>
              )}
            </Box>
          </DialogContentText>
        </DialogContent>
        <DialogActions
          sx={{
            p: 2,
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 1, sm: 0 },
          }}
        >
          <Button
            onClick={handleCloseConfirmDialog}
            variant="outlined"
            fullWidth={isMobile}
            sx={{
              borderColor: "#1976D2",
              color: "#1976D2",
              borderRadius: 2,
              textTransform: "none",
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            autoFocus
            fullWidth={isMobile}
            sx={{
              background: "linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)",
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                background: "linear-gradient(135deg, #1565C0 0%, #2196F3 100%)",
              },
            }}
          >
            Confirmar envio
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog - Cancelar/Encerrar */}
      <Dialog
        open={openCancelDialog}
        onClose={handleCloseCancelDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CancelIcon sx={{ color: "#f44336" }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Encerrar solicitação
          </Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText component="div">
            <Typography variant="body1" gutterBottom>
              Tem certeza que deseja encerrar esta solicitação?
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Todos os dados preenchidos serão perdidos e o formulário será
              limpo.
            </Typography>
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: alpha("#ff9800", 0.08),
                borderRadius: 2,
                border: `1px solid ${alpha("#ff9800", 0.3)}`,
              }}
            >
              <Typography
                variant="body2"
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <WarningIcon sx={{ color: "#ff9800" }} fontSize="small" />
                <strong>Atenção:</strong> Esta ação não pode ser desfeita.
              </Typography>
            </Box>
          </DialogContentText>
        </DialogContent>
        <DialogActions
          sx={{
            p: 2,
            flexDirection: { xs: "column", sm: "row" },
            gap: { xs: 1, sm: 0 },
          }}
        >
          <Button
            onClick={handleCloseCancelDialog}
            variant="outlined"
            fullWidth={isMobile}
            sx={{
              borderColor: "#1976D2",
              color: "#1976D2",
              borderRadius: 2,
              textTransform: "none",
            }}
          >
            Continuar preenchendo
          </Button>
          <Button
            onClick={handleCancel}
            variant="contained"
            autoFocus
            fullWidth={isMobile}
            sx={{
              background: "linear-gradient(135deg, #f44336 0%, #ef5350 100%)",
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                background: "linear-gradient(135deg, #d32f2f 0%, #e53935 100%)",
              },
            }}
          >
            Sim, encerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Formulario;
