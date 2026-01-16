local function StartScript()
    -- COLOQUE AQUI TODO O CÓDIGO DO SEU CLIENT
    -- eventos, NUI, efeitos, etc.
end

local function Authenticate()
    print("^3[LICENÇA] Autenticando licença no painel...^7")

    PerformHttpRequest(
        LicenseConfig.API_URL .. "/api/validate",
        function(errorCode, resultData, resultHeaders)
            if errorCode == 200 then
                local ok, data = pcall(json.decode, resultData)
                if not ok or not data then
                    print("^1[LICENÇA] Resposta inválida do servidor.^7")
                    return
                end

                if data.valid then
                    print("^2[LICENÇA] Licença válida! Iniciando script...^7")
                    StartScript()
                else
                    print("^1[LICENÇA] Bloqueado: " .. (data.message or "Licença inválida") .. "^7")
                    if data.current_ip then
                        print("^3[LICENÇA] IP atual: " .. data.current_ip .. "^7")
                    end
                end
            else
                print("^1[LICENÇA] Erro HTTP " .. tostring(errorCode) .. " ao validar.^7")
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

Authenticate()

