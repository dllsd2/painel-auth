const express = require('express');
const router = express.Router();
const User = require('../models/User');
const License = require('../models/License');
const { Op } = require('sequelize');

// Middleware para verificar autenticação
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.redirect('/');
};

// Middleware para verificar admin
const isAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.isAdmin) return next();
    res.status(403).send('Acesso negado. Apenas administradores.');
};

router.get('/', (req, res) => {
    if (req.isAuthenticated()) return res.redirect('/dashboard');
    res.render('login');
});

router.get('/dashboard', isAuthenticated, async (req, res) => {
    try {
        const licenses = await License.findAll({ where: { UserId: req.user.id } });
        res.render('dashboard', { user: req.user, licenses });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao carregar dashboard');
    }
});

router.post('/license/update-ip', isAuthenticated, async (req, res) => {
    const { licenseId, ip } = req.body;
    try {
        const license = await License.findOne({ where: { id: licenseId, UserId: req.user.id } });
        if (!license) return res.status(404).send('Licença não encontrada');
        
        license.ip = ip;
        await license.save();
        res.redirect('/dashboard');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao atualizar IP');
    }
});

// Admin Routes
router.get('/admin', isAdmin, async (req, res) => {
    try {
        let whereClause = {};
        const search = req.query.search;
        const manageId = req.query.manageId;
        let managedUser = null;

        // Busca geral na lista
        if (search) {
            whereClause = {
                [Op.or]: [
                    { discordId: { [Op.like]: `%${search}%` } },
                    { username: { [Op.like]: `%${search}%` } }
                ]
            };
        }

        // Busca específica para o card de gerenciamento
        if (manageId) {
            managedUser = await User.findOne({ 
                where: { discordId: manageId },
                include: License
            });
        }

        const users = await User.findAll({ 
            where: whereClause,
            include: License 
        });
        
        res.render('admin', { user: req.user, users, search, managedUser, manageId });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao carregar painel admin');
    }
});

router.post('/admin/create-license', isAdmin, async (req, res) => {
    const { discordId, scriptName } = req.body;
    try {
        // Tenta encontrar o usuário pelo ID do Discord
        let user = await User.findOne({ where: { discordId: discordId } });

        // Se o usuário não existir, cria um usuário "placeholder"
        if (!user) {
            user = await User.create({
                discordId: discordId,
                username: 'Aguardando Login', // Nome provisório até a pessoa logar
                isAdmin: false
            });
        }

        await License.create({
            UserId: user.id,
            scriptName: scriptName
        });
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao criar licença: ' + err.message);
    }
});

router.post('/admin/toggle-admin', isAdmin, async (req, res) => {
    const { userId } = req.body;
    try {
        const user = await User.findByPk(userId);
        if (user) {
            user.isAdmin = !user.isAdmin;
            await user.save();
        }
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao alterar permissão');
    }
});

router.post('/admin/manage-admin', isAdmin, async (req, res) => {
    const { discordId, action } = req.body;
    try {
        let user = await User.findOne({ where: { discordId } });

        if (action === 'add') {
            if (!user) {
                user = await User.create({
                    discordId: discordId,
                    username: 'Novo Admin (Aguardando Login)',
                    isAdmin: true
                });
            } else {
                user.isAdmin = true;
                await user.save();
            }
        } else if (action === 'remove') {
            if (user) {
                user.isAdmin = false;
                await user.save();
            }
        }
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao gerenciar admin: ' + err.message);
    }
});

router.post('/admin/delete-license', isAdmin, async (req, res) => {
    const { licenseId } = req.body;
    try {
        await License.destroy({ where: { id: licenseId } });
        res.redirect('/admin');
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao remover licença');
    }
});

module.exports = router;
