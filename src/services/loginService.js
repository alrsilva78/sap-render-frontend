// loginService.js
const API_BASE_URL = 'http://localhost:8081';

export const loginAdmin = async (cpf) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cpf })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Salva o token e dados do admin
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('admin_data', JSON.stringify(data.admin));
            return { success: true, admin: data.admin };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Erro no login:', error);
        return { success: false, message: 'Erro de conexão com o servidor' };
    }
};

export const logoutAdmin = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('admin_data');
    window.location.href = '/';
};