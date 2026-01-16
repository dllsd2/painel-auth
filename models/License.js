const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const crypto = require('crypto');

const License = sequelize.define('License', {
    key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    scriptName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    ip: {
        type: DataTypes.STRING,
        allowNull: true
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
});

User.hasMany(License);
License.belongsTo(User);

License.beforeValidate((license, options) => {
    if (!license.key) {
        // Sanitiza o nome do script (apenas letras e números, maiúsculo)
        const prefix = (license.scriptName || 'SCRIPT').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 10);
        const random = crypto.randomBytes(8).toString('hex').toUpperCase();
        license.key = `${prefix}-${random}`;
    }
});

module.exports = License;
