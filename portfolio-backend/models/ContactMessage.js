// models/ContactMessage.js
// ─────────────────────────────────────────────────────────────
//  Sequelize model for the contact_messages table.
//  Sequelize uses parameterised queries internally, so all
//  user-supplied data is safely escaped — no raw string
//  interpolation ever reaches the database driver.
// ─────────────────────────────────────────────────────────────
'use strict';

const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class ContactMessage extends Model {}

ContactMessage.init(
  {
    // ── id ──────────────────────────────────────────────────
    id: {
      type:          DataTypes.INTEGER,
      primaryKey:    true,
      autoIncrement: true,
      allowNull:     false,
    },

    // ── name ────────────────────────────────────────────────
    name: {
      type:      DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name cannot be blank.' },
        len:      { args: [2, 255], msg: 'Name must be between 2 and 255 characters.' },
      },
    },

    // ── email ───────────────────────────────────────────────
    email: {
      type:      DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty:    { msg: 'Email cannot be blank.' },
        isEmail:     { msg: 'Must be a valid email address.' },
        len:         { args: [5, 255], msg: 'Email must be between 5 and 255 characters.' },
      },
    },

    // ── subject ─────────────────────────────────────────────
    subject: {
      type:      DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
      validate: {
        len: { args: [0, 255], msg: 'Subject cannot exceed 255 characters.' },
      },
    },

    // ── message ─────────────────────────────────────────────
    message: {
      type:      DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Message cannot be blank.' },
        len:      { args: [10, 10000], msg: 'Message must be between 10 and 10,000 characters.' },
      },
    },

    // ── ip_address ──────────────────────────────────────────
    // Stored for abuse-detection only; never exposed via API
    ip_address: {
      type:      DataTypes.STRING(45),   // IPv6 max length
      allowNull: true,
      defaultValue: null,
    },

    // ── created_at ──────────────────────────────────────────
    // Sequelize handles this automatically because of underscored:true
    created_at: {
      type:         DataTypes.DATE,
      allowNull:    false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName:      'ContactMessage',
    tableName:      'contact_messages',
    // We set updatedAt: false globally in database.js but be explicit here too
    updatedAt:      false,
    createdAt:      'created_at',
    freezeTableName: true,
    indexes: [
      { fields: ['email'] },
      { fields: ['created_at'] },
    ],
  }
);

module.exports = ContactMessage;
