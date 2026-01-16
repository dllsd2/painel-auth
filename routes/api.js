const express = require('express');
const router = express.Router();
const License = require('../models/License');

router.post('/validate', async (req, res) => {
    const { key } = req.body;
    // Tenta pegar o IP de várias fontes para garantir compatibilidade com proxies (Netlify/Nginx)
    const requestIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    
    // Remove prefixo IPv6 mapped to IPv4 se existir
    const cleanIp = requestIp ? requestIp.split(',')[0].trim().replace('::ffff:', '') : '';

    try {
        const license = await License.findOne({ where: { key } });

        if (!license) {
            return res.json({ success: false, message: 'Licença inválida' });
        }

        if (!license.isActive) {
            return res.json({ success: false, message: 'Licença desativada' });
        }

        // Se a licença não tem IP definido, falha (usuário deve definir no painel)
        if (!license.ip) {
             return res.json({ success: false, message: 'IP não configurado na licença. Configure no painel.', request_ip: cleanIp });
        }

        if (license.ip !== cleanIp) {
             return res.json({ success: false, message: 'IP não autorizado', registered_ip: license.ip, request_ip: cleanIp });
        }

        return res.json({ success: true, message: 'Autenticado com sucesso', script: license.scriptName });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Erro interno' });
    }
});

module.exports = router;
