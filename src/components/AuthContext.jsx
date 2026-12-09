// src/components/AuthContext.jsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";

const AuthContext = createContext();

// =========================
// API BASE URL
// =========================
const getApiUrl = () => {
  // Se estiver no Render (produção)
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `https://sap-wtyb.onrender.com`;  // ← MUDE para HTTPS e remova a porta :8080
  }
  // Se estiver no PC com React rodando na porta 8080
  return 'http://localhost:8080';
};



const API_BASE_URL = getApiUrl();

// =========================
// GET VALID TOKEN
// =========================
const getValidToken = () => {
  const token = localStorage.getItem("auth_token");
  
  if (!token) return null;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiracao = payload.exp * 1000;
    
    if (Date.now() >= expiracao) {
      console.log("Token expirado");
      localStorage.removeItem("auth_token");
      localStorage.removeItem("adminData");
      return null;
    }
    
    return token;
  } catch (e) {
    console.error("Erro ao verificar token:", e);
    return token;
  }
};

// =========================
// GET TOKEN (SIMPLES)
// =========================
const getToken = () => {
  return localStorage.getItem("auth_token");
};

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [authError, setAuthError] = useState(null);

  const usuario = adminData;

  // =========================
  // ADMIN LOGIN (COM TOKEN)
  // =========================
  const login = async (cpf, senha) => {
    setLoading(true);
    setAuthError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/administradores/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ cpf, senha }),
        }
      );

      let data = null;

      try {
        data = await response.json();
      } catch (e) {
        console.log("Resposta sem JSON do backend");
      }

      if (!response.ok) {
        return {
          success: false,
          message: data?.message || "Erro ao realizar login",
        };
      }

      if (data.token) {
        localStorage.setItem("auth_token", data.token);
        console.log("Token salvo com sucesso!");
      } else {
        console.warn("Backend não retornou token");
        return {
          success: false,
          message: "Erro na autenticação: token não recebido",
        };
      }

      localStorage.setItem("adminData", JSON.stringify(data));
      
      setIsAdmin(true);
      setAdminData(data);

      return {
        success: true,
        message: "Login realizado com sucesso",
        token: data.token,
        admin: data
      };
    } catch (error) {
      console.error(error);
      return {
        success: false,
        message: "Erro de conexão com servidor",
      };
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // LOGOUT
  // =========================
  const logout = useCallback(() => {
    console.log("🔄 Executando logout...");
    setIsAdmin(false);
    setAdminData(null);
    setAuthError(null);
    
    localStorage.removeItem("auth_token");
    localStorage.removeItem("adminData");
    localStorage.removeItem("admin_cpf");
    
    console.log("✅ Logout concluído");
  }, []);

  // =========================
  // VERIFICAR SE O TOKEN É VÁLIDO
  // =========================
  const verificarTokenBackend = useCallback(async () => {
    const token = getValidToken();
    if (!token) {
      if (isAdmin) logout();
      return false;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/administradores/verificar-token`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        console.log("Token inválido no backend");
        logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Erro ao verificar token:", error);
      return false;
    }
  }, [isAdmin, logout]);

  // =========================
  // FUNÇÃO PARA REQUISIÇÕES AUTENTICADAS
  // =========================
  const authenticatedFetch = useCallback(async (url, options = {}) => {
    const token = getValidToken();
    
    if (!token) {
      throw new Error("Usuário não autenticado");
    }
    
    const defaultOptions = {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        ...options.headers,
      },
    };
    
    const mergedOptions = { ...defaultOptions, ...options };
    mergedOptions.headers = { ...defaultOptions.headers, ...options.headers };
    
    const response = await fetch(url, mergedOptions);
    
    if (response.status === 401 || response.status === 403) {
      logout();
      throw new Error("Sessão expirada. Faça login novamente.");
    }
    
    return response;
  }, [logout]);

  // =========================
  // RESTORE SESSION
  // =========================
  useEffect(() => {
    const restoreSession = async () => {
      const storedUser = localStorage.getItem("adminData");
      const token = getValidToken();
      
      if (storedUser && token) {
        try {
          const user = JSON.parse(storedUser);
          setAdminData(user);
          setIsAdmin(true);
          console.log("✅ Sessão restaurada com sucesso!");
        } catch (e) {
          console.error("Erro ao restaurar sessão:", e);
          logout();
        }
      } else {
        console.log("Nenhuma sessão ativa encontrada");
        setIsAdmin(false);
        setAdminData(null);
      }
    };
    
    restoreSession();
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        loading,
        login,
        logout,
        usuario,
        isAuthenticated: isAdmin,
        authError,
        getValidToken,
        getToken,              // ADICIONADO: função simples para obter o token
        authenticatedFetch,   // ADICIONADO: função para requisições autenticadas
        API_BASE_URL,
        verificarTokenBackend,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export default AuthContext;