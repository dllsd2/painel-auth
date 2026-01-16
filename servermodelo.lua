local API_URL = "https://painel-auth.onrender.com"

local function startServerSide()
    -- COLOQUE AQUI OS EVENTOS E LÓGICA DO SERVIDOR
    -- RegisterNetEvent, TriggerClientEvent, etc.
end

local function authenticate()
    print("^3[LICENÇA] Autenticando licença no painel (server)...^7")

    PerformHttpRequest(
        API_URL .. "/api/validate",
        function(errorCode, resultData, resultHeaders)
            if errorCode == 200 then
                local ok, data = pcall(json.decode, resultData)
                if not ok or not data then
                    print("^1[LICENÇA] Resposta inválida do servidor.^7")
                    return
                end

                if data.valid then
                    print("^2[LICENÇA] Licença válida! Iniciando lógica server...^7")
                    startServerSide()
                else
                    print("^1[LICENÇA] Bloqueado: " .. (data.message or "Licença inválida") .. "^7")
                    if data.current_ip then
                        print("^3[LICENÇA] IP atual: " .. data.current_ip .. "^7")
                    end
                    StopResource(GetCurrentResourceName())
                end
            else
                print("^1[LICENÇA] Erro HTTP " .. tostring(errorCode) .. " ao validar.^7")
                StopResource(GetCurrentResourceName())
            end
        end,
        "POST",
        json.encode({
            license_key = LicenseConfig.LICENSE_KEY,
            script_name = LicenseConfig.SCRIPT_NAME
        }),
        {
            ["Content-Type"] = "application/json"
        }
    )
end

CreateThread(function()
    Wait(2000)
    authenticate()
end)

