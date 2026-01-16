LicenseConfig = {
    -- NÃO MEXER
    API_URL = "https://painel-auth.onrender.com",
    SCRIPT_NAME = "TESTESCRIPT",
    -- MEXER AQUI (ALTERE AQUI SO)
    LICENSE_KEY = "TESTESCRIPT-XXXXXXXXXXXX"
}

if IsDuplicityVersion ~= nil and IsDuplicityVersion() then
    -- SERVER SIDE
    function MozaicoAuth_Server()
        local authOk = false

        -- 1. Proxy para fazer a requisição HTTP (já que o client não pode nativamente sem proxy)
        RegisterNetEvent("mozaico:proxy_auth", function(data)
            local src = source
            -- Verifica se os dados foram enviados
            if not data or not data.license_key then 
                print("^1[MOZAICO SHOP] Dados de autenticação inválidos recebidos do client.^7")
                return 
            end

            PerformHttpRequest(
                LicenseConfig.API_URL .. "/api/validate",
                function(errorCode, resultData, resultHeaders)
                    TriggerClientEvent("mozaico:auth_result", src, errorCode, resultData)
                end,
                "POST",
                json.encode(data),
                {["Content-Type"] = "application/json"}
            )
        end)

        -- 2. Recebe confirmação de sucesso do client
        RegisterNetEvent("mozaico:auth_ok", function()
            authOk = true
            print("^2[MOZAICO SHOP] Script autenticado com sucesso! Protegido pelo painel Mozaico Shop.^7")
        end)

        -- 3. Responde ao check de "vida" do client (para provar que o server side não foi apagado)
        RegisterNetEvent("mozaico:check_alive", function()
            TriggerClientEvent("mozaico:alive_pong", source)
        end)

        -- 4. Monitoramento (Watchdog)
        -- Só derruba o script se tiver players online e a auth falhar/não acontecer
        CreateThread(function()
            local checks = 0
            while not authOk do
                Wait(10000) -- Verifica a cada 10 segundos
                
                -- Só conta como falha se tiver alguém online (client rodando)
                if GetNumPlayerIndices() > 0 then
                    checks = checks + 1
                    if checks >= 3 then -- Se após 30 segundos com player online não autenticar
                        print("^1[MOZAICO SHOP] vc apagou a auth no client ne safado, se não por de volta o script não funciona.^7")
                        StopResource(GetCurrentResourceName())
                        break
                    end
                else
                    checks = 0 -- Reseta contagem se servidor estiver vazio
                end
            end
        end)
    end

else
    -- CLIENT SIDE
    function MozaicoAuth_Client(startFn)
        local serverAlive = false
        
        -- 1. Verifica se o código do servidor (auth) existe
        TriggerServerEvent("mozaico:check_alive")
        RegisterNetEvent("mozaico:alive_pong", function()
            serverAlive = true
        end)

        CreateThread(function()
            Wait(5000) -- Espera 5s pela resposta do servidor
            if not serverAlive then
                print("^1[MOZAICO SHOP] vc apagou a auth no server ne safado, se não por de volta o script não funciona.^7")
                -- Trava o client ou força erro
                while true do
                    print("^1[MOZAICO SHOP] SCRIPT CORROMPIDO (AUTH SERVER REMOVIDA)^7")
                    Wait(1000)
                end
            end
        end)

        -- 2. Inicia autenticação (pede ao server para consultar a API)
        print("^3[MOZAICO SHOP] Autenticando licença no painel...^7")
        
        TriggerServerEvent("mozaico:proxy_auth", {
            license_key = LicenseConfig.LICENSE_KEY,
            script_name = LicenseConfig.SCRIPT_NAME
        })

        -- 3. Recebe o resultado
        RegisterNetEvent("mozaico:auth_result", function(errorCode, resultData)
            if errorCode == 200 then
                local ok, data = pcall(json.decode, resultData)
                if ok and data and data.valid then
                    print("^2[MOZAICO SHOP] Script autenticado com sucesso!^7")
                    print("^3[MOZAICO SHOP] Sistema de proteção by Mozaico Shop.^7")
                    
                    -- Avisa o server que deu bom
                    TriggerServerEvent("mozaico:auth_ok")
                    
                    -- Inicia o script real
                    if type(startFn) == "function" then
                        startFn()
                    end
                else
                    print("^1[MOZAICO SHOP] Bloqueado: " .. (data and data.message or "Licença inválida") .. "^7")
                end
            else
                print("^1[MOZAICO SHOP] Erro HTTP " .. tostring(errorCode) .. " ao validar licença.^7")
            end
        end)
    end
end
