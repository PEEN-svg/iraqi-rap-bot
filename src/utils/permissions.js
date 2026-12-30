const { PermissionFlagsBits } = require('discord.js');
const { ensureGuildSettings } = require('../db/database');

function isAdmin(member) {
  if (!member) return false;
  return member.permissions.has(PermissionFlagsBits.Administrator) || member.id === member.guild.ownerId;
}

function isStaff(member) {
  if (!member) return false;
  if (isAdmin(member)) return true;
  if (
    member.permissions.has(PermissionFlagsBits.ModerateMembers) ||
    member.permissions.has(PermissionFlagsBits.ManageMessages) ||
    member.permissions.has(PermissionFlagsBits.KickMembers) ||
    member.permissions.has(PermissionFlagsBits.BanMembers)
  ) {
    return true;
  }
  const settings = ensureGuildSettings(member.guild.id);
  if (settings.staff_role && member.roles.cache.has(settings.staff_role)) {
    return true;
  }
  return false;
}

function canModerateTarget(actor, target) {
  if (!target) return { ok: false, reason: 'العضو غير موجود داخل السيرفر.' };
  if (target.id === actor.id) return { ok: false, reason: 'ما تقدر تطبق هذا الإجراء على نفسك!' };
  if (target.id === actor.guild.ownerId) return { ok: false, reason: 'ما تقدر تطبق هذا الإجراء على مالك السيرفر.' };
  if (target.id === actor.guild.members.me?.id) return { ok: false, reason: 'ما أقدر أطبق هذا الإجراء على نفسي!' };
  if (actor.id !== actor.guild.ownerId && target.roles.highest.position >= actor.roles.highest.position) {
    return { ok: false, reason: 'رتبة هذا العضو أعلى من رتبتك أو تساويها.' };
  }
  return { ok: true };
}

function botCanManageTarget(guild, target) {
  const me = guild.members.me;
  if (!me) return false;
  if (target.id === guild.ownerId) return false;
  return me.roles.highest.position > target.roles.highest.position;
}

module.exports = {
  isAdmin,
  isStaff,
  canModerateTarget,
  botCanManageTarget,
};
