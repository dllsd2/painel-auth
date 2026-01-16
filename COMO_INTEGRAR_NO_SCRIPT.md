# Exemplos de Integração no Seu Script

Abaixo estão exemplos de como você deve colocar no seu script (seja ele em Node.js, Python ou Lua) para validar a licença com este painel.

Você deve substituir `SEU_DOMINIO.com` pelo link do seu site após o deploy (ex: `https://meu-painel-auth.onrender.com`).

---

## 1. Exemplo em Node.js
Use este código se o seu script for feito em Node.js (Discord bots, ferramentas CLI, etc).

```javascript
const axios = require('axios'); // npm install axios
const crypto = require('crypto');

// Configuração
const API_URL = 'https://SEU-APP-NO-RENDER.onrender.com'; // Coloque o link do seu painel aqui
const LICENSE_KEY = 'SCRIPT-XXXXXXXX'; // A chave de licença do usuário
const SCRIPT_NAME = 'Anti-Cheat V1'; // O nome do script (opcional, para validação extra)

async function authenticate() {
    try {
        console.log('Autenticando...');

        // 1. Validar a licença
        const response = await axios.post(`${API_URL}/api/validate`, {
            license_key: LICENSE_KEY,
            script_name: SCRIPT_NAME // Opcional
        });

        if (response.data.valid) {
            console.log('✅ Sucesso! Licença válida.');
            console.log('Mensagem:', response.data.message);
            
            // SEU CÓDIGO DO SCRIPT COMEÇA AQUI
            startScript();
        } else {
            console.error('❌ Erro: Licença inválida ou expirada.');
            process.exit(1);
        }

    } catch (error) {
        if (error.response) {
            // O servidor respondeu com um erro (ex: IP inválido)
            console.error('❌ Falha na autenticação:', error.response.data.message);
            
            if (error.response.data.message.includes('IP não autorizado')) {
                 console.log(`⚠️ Seu IP atual (${error.response.data.current_ip}) não está autorizado.`);
                 console.log('Acesse o painel para atualizar seu IP.');
            }
        } else {
            console.error('❌ Erro de conexão:', error.message);
        }
        process.exit(1);
    }
}

function startScript() {
    console.log('🚀 Script iniciado com sucesso!');
    // Lógica do seu script...
}

authenticate();
```

---

## 2. Exemplo em Python
Use este código se o seu script for em Python.

```python
import requests # pip install requests
import sys

# Configuração
API_URL = 'https://SEU-APP-NO-RENDER.onrender.com'
LICENSE_KEY = 'SCRIPT-XXXXXXXX'

def authenticate():
    print("Autenticando...")
    
    try:
        payload = {
            'license_key': LICENSE_KEY
        }
        
        response = requests.post(f"{API_URL}/api/validate", json=payload)
        data = response.json()
        
        if response.status_code == 200 and data.get('valid'):
            print("✅ Licença válida!")
            start_script()
        else:
            print(f"❌ Erro: {data.get('message', 'Licença inválida')}")
            if 'current_ip' in data:
                print(f"⚠️ IP Atual: {data['current_ip']}")
                print("Por favor, atualize seu IP no painel.")
            sys.exit(1)
            
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
        sys.exit(1)

def start_script():
    print("🚀 Script rodando...")
    # Seu código aqui

if __name__ == "__main__":
    authenticate()
```

## 3. Exemplo em Lua (FiveM / Roblox)
Exemplo básico usando `PerformHttpRequest` (comum em FiveM).

```lua
local API_URL = "https://SEU-APP-NO-RENDER.onrender.com"
local LICENSE_KEY = "SCRIPT-XXXXXXXX"

function Authenticate()
    print("^3Autenticando licença...^7")
    
    PerformHttpRequest(API_URL .. "/api/validate", function(errorCode, resultData, resultHeaders)
        if errorCode == 200 then
            local data = json.decode(resultData)
            if data.valid then
                print("^2✅ Licença válida! Iniciando script...^7")
                StartScript()
            else
                print("^1❌ Licença inválida: " .. (data.message or "Desconhecido") .. "^7")
            end
        else
            -- Tenta ler a mensagem de erro se houver
            if resultData then
                local data = json.decode(resultData)
                print("^1❌ Erro de autenticação: " .. (data and data.message or "Erro HTTP " .. errorCode) .. "^7")
            else
                print("^1❌ Erro de conexão (HTTP " .. errorCode .. ")^7")
            end
        end
    end, 'POST', json.encode({
        license_key = LICENSE_KEY
    }), { ["Content-Type"] = "application/json" })
end

function StartScript()
    -- Seu código aqui
    print("Script iniciado.")
end

Authenticate()
```
