const express = require('express');
const router = express.Router();
const License = require('../models/License');

router.post('/validate', async (req, res) => {
    const key =
        req.body.license_key ||
        req.body.key ||
        req.body.licenseKey;

    const requestIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const cleanIp = requestIp ? requestIp.split(',')[0].trim().replace('::ffff:', '') : '';

    try {
        if (!key) {
            return res.status(400).json({
                valid: false,
                message: 'Chave de licença não enviada'
            });
        }

        const license = await License.findOne({ where: { key } });

        if (!license) {
            return res.status(200).json({ valid: false, message: 'Licença inválida' });
        }

        if (!license.isActive) {
            return res.status(200).json({ valid: false, message: 'Licença desativada' });
        }

        if (!license.ip) {
            return res.status(200).json({
                valid: false,
                message: 'IP não configurado na licença. Configure no painel.',
                current_ip: cleanIp
            });
        }

        if (license.ip !== cleanIp) {
            return res.status(200).json({
                valid: false,
                message: 'IP não autorizado',
                registered_ip: license.ip,
                current_ip: cleanIp
            });
        }

        return res.status(200).json({
            valid: true,
            message: 'Autenticado com sucesso',
            script: license.scriptName,
            current_ip: cleanIp
        });
    } catch (err) {
        console.error('Erro na validação de licença:', err);
        res.status(500).json({ valid: false, message: 'Erro interno no servidor de licença' });
    }
});

module.exports = router;
