const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getTempVoice } = require('../../db/database');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('studio')
    .setDescription('التحكم بالستوديو الصوتي المؤقت الخاص بيك')
    .addSubcommand((sub) =>
      sub
        .setName('rename')
        .setDescription('تغيير اسم الستوديو الصوتي')
        .addStringOption((opt) => opt.setName('name').setDescription('الاسم الجديد').setRequired(true).setMaxLength(80))
    )
    .addSubcommand((sub) =>
      sub
        .setName('limit')
        .setDescription('تحديد الحد الأقصى للموجودين بالستوديو (0 = بلا حد)')
        .addIntegerOption((opt) => opt.setName('number').setDescription('العدد (0 إلى 99)').setRequired(true).setMinValue(0).setMaxValue(99))
    )
    .addSubcommand((sub) => sub.setName('lock').setDescription('قفل الستوديو ومنع دخول الآخرين'))
    .addSubcommand((sub) => sub.setName('unlock').setDescription('فتح الستوديو للجميع'))
    .addSubcommand((sub) =>
      sub
        .setName('kick')
        .setDescription('طرد شخص من الستوديو الصوتي مالك')
        .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true))
    ),

  async execute(interaction) {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return interaction.reply(eph({ embeds: [errorEmbed('لازم تكون داخل الستوديو الصوتي الخاص بيك أولاً.')] }));
    }

    const temp = getTempVoice(voiceChannel.id);
    if (!temp) {
      return interaction.reply(eph({ embeds: [errorEmbed('هذه القناة ليست ستوديو مؤقت.')] }));
    }

    const isOwner = temp.owner_id === interaction.user.id;
    const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.ManageChannels);
    if (!isOwner && !isAdmin) {
      return interaction.reply(eph({ embeds: [errorEmbed('بس صاحب الستوديو يقدر يتحكم بيه.')] }));
    }

    const sub = interaction.options.getSubcommand();

    if (sub === 'rename') {
      const name = interaction.options.getString('name');
      await voiceChannel.setName(`🎙️・${name}`);
      return interaction.reply(eph({ embeds: [successEmbed(`تم تغيير اسم الستوديو إلى **${name}**.`)] }));
    }

    if (sub === 'limit') {
      const number = interaction.options.getInteger('number');
      await voiceChannel.setUserLimit(number);
      return interaction.reply(
        eph({ embeds: [successEmbed(number === 0 ? 'تم إلغاء حد الأعضاء.' : `تم ضبط حد الستوديو على **${number}** أعضاء.`)] })
      );
    }

    if (sub === 'lock') {
      await voiceChannel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: false });
      return interaction.reply(eph({ embeds: [successEmbed('تم قفل الستوديو الصوتي 🔒.')] }));
    }

    if (sub === 'unlock') {
      await voiceChannel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: null });
      return interaction.reply(eph({ embeds: [successEmbed('تم فتح الستوديو للجميع 🔓.')] }));
    }

    if (sub === 'kick') {
      const user = interaction.options.getUser('user');
      const member = voiceChannel.members.get(user.id);
      if (!member) {
        return interaction.reply(eph({ embeds: [errorEmbed('هذا العضو مو موجود داخل الستوديو مالك.')] }));
      }
      if (member.id === interaction.user.id) {
        return interaction.reply(eph({ embeds: [errorEmbed('ما تقدر تطرد نفسك.')] }));
      }
      await member.voice.disconnect(`Kicked from temp studio by ${interaction.user.tag}`);
      return interaction.reply(eph({ embeds: [successEmbed(`تم طرد ${user} من الستوديو.`)] }));
    }
  },
};
