const axios = require('axios'); // Precisa instalar axios: npm install axios

// Configuração
const API_URL = 'http://localhost:3000/api/validate';
const LICENSE_KEY = 'SUA_CHAVE_DE_LICENCA_AQUI';

async function checkLicense() {
    console.log('Verificando licença...');
    
    try {
        const response = await axios.post(API_URL, {
            key: LICENSE_KEY
        });

        const data = response.data;

        if (data.success) {
            console.log(`✅ Sucesso! Script autorizado: ${data.script}`);
            // Iniciar o script aqui
            startScript();
        } else {
            console.error(`❌ Falha na autenticação: ${data.message}`);
            if (data.registered_ip) {
                console.log(`IP Registrado: ${data.registered_ip}`);
                console.log(`Seu IP Atual: ${data.request_ip}`);
            }
            process.exit(1);
        }
    } catch (error) {
        console.error('Erro de conexão com o servidor de licença:', error.message);
        process.exit(1);
    }
}

function startScript() {
    console.log('--- INICIANDO SCRIPT ---');
    // Lógica do seu script aqui
}

checkLicense();
