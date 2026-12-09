// api/solicitacaoApi.js (ou onde estiver sua função)

// Função para pegar a URL correta da API
const getApiUrl = () => {
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `http://${window.location.hostname}:8081`;
  }
  return 'http://localhost:8081';
};

const API_BASE_URL = getApiUrl();

export const criarSolicitacao = async (dados, arquivo) => {
  const formData = new FormData();

  // 🔥 Envia o objeto completo como JSON string
  // O backend espera: nome, email, telefone, cep, endereco, bairro, municipio, tipo, comentarioUsuario, etc.
  formData.append("solicitacao", JSON.stringify(dados));

  // Envia o arquivo (apenas ZIP é aceito pelo backend)
  if (arquivo) {
    formData.append("arquivo", arquivo);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/home/solicitacoes`, {
      method: "POST",
      body: formData,
      // ⚠️ Não coloque header Content-Type - o browser define automaticamente com boundary
    });

    // Verificar se a resposta é OK
    if (!response.ok) {
      let errorMessage;
      const contentType = response.headers.get("content-type");
      
      if (contentType && contentType.includes("application/json")) {
        const errorData = await response.json();
        errorMessage = typeof errorData === 'string' ? errorData : errorData.message || "Erro ao criar solicitação";
      } else {
        errorMessage = await response.text();
      }
      
      throw new Error(errorMessage);
    }

    const resultado = await response.json();
    return { success: true, data: resultado };
    
  } catch (error) {
    console.error("Erro na criação da solicitação:", error);
    return { success: false, error: error.message };
  }
};

// 🔥 Função para consultar solicitações por CPF
export const consultarSolicitacoesPorCpf = async (cpf) => {
  try {
    const cpfLimpo = cpf.replace(/\D/g, '');
    const response = await fetch(`${API_BASE_URL}/home/solicitacoes/consultar/${cpfLimpo}`);
    
    if (!response.ok) {
      throw new Error("Erro ao consultar solicitações");
    }
    
    return await response.json();
  } catch (error) {
    console.error("Erro na consulta:", error);
    throw error;
  }
};

// 🔥 Função para consultar por protocolo
export const consultarPorProtocolo = async (protocolo) => {
  try {
    const response = await fetch(`${API_BASE_URL}/home/solicitacoes/protocolo/${protocolo}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error("Erro ao consultar protocolo");
    }
    
    return await response.json();
  } catch (error) {
    console.error("Erro na consulta:", error);
    throw error;
  }
};

// 🔥 Função para buscar histórico
export const buscarHistorico = async (protocolo) => {
  try {
    const response = await fetch(`${API_BASE_URL}/home/solicitacoes/historico/${protocolo}`);
    
    if (!response.ok) {
      throw new Error("Erro ao buscar histórico");
    }
    
    return await response.json();
  } catch (error) {
    console.error("Erro no histórico:", error);
    throw error;
  }
};

// 🔥 Função para fazer download do arquivo ZIP
export const downloadArquivo = async (protocolo) => {
  try {
    const response = await fetch(`${API_BASE_URL}/home/solicitacoes/download/${protocolo}`);
    
    if (!response.ok) {
      throw new Error("Erro ao fazer download");
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    // Extrair nome do arquivo do header Content-Disposition
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = `${protocolo}.zip`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="(.+)"/);
      if (match) filename = match[1];
    }
    
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    return { success: true };
  } catch (error) {
    console.error("Erro no download:", error);
    throw error;
  }
};