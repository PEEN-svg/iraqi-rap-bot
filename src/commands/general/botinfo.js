const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, OAuth2Scopes, PermissionFlagsBits } = require('discord.js');
const { resolveOwnerUser } = require('../../utils/owner');
const { COLORS } = require('../../config/constants');
const { baseEmbed, formatDurationMs } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('معلومات البوت وحالته ورابط الملف الشخصي لمالكه'),

  async execute(interaction) {
    await interaction.deferReply();
    const { client } = interaction;
    const owner = await resolveOwnerUser(client, interaction.guild);
    const botUser = await client.users.fetch(client.user.id, { force: true }).catch(() => client.user);

    const totalMembers = client.guilds.cache.reduce((sum, g) => sum + (g.memberCount || 0), 0);
    const uptime = formatDurationMs(client.uptime || 0);

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`🤖 ${botUser.username} — بوت سستم الراب العراقي`)
      .setThumbnail(botUser.displayAvatarURL({ size: 256 }))
      .addFields(
        {
          name: '👑 المالك / المطور',
          value: owner ? `${owner} (\`${owner.username}\`)` : 'غير محدد',
          inline: true,
        },
        { name: '🌐 السيرفرات', value: `**${client.guilds.cache.size}**`, inline: true },
        { name: '👥 الأعضاء', value: `**${totalMembers}**`, inline: true },
        { name: '⏱️ مدة التشغيل', value: uptime, inline: true },
        { name: '📶 البنق', value: `\`${client.ws.ping}ms\``, inline: true },
        { name: '🧩 الأوامر', value: `**${client.commands.size}** أمر سلاش`, inline: true }
      );

    const bannerUrl = botUser.bannerURL?.({ size: 1024 });
    if (bannerUrl) embed.setImage(bannerUrl);

    const buttons = [];
    if (owner) {
      buttons.push(
        new ButtonBuilder()
          .setLabel(`حساب المالك: ${owner.username}`.slice(0, 80))
          .setEmoji('👑')
          .setStyle(ButtonStyle.Link)
          .setURL(`https://discord.com/users/${owner.id}`)
      );
    }

    const inviteUrl = client.generateInvite({
      scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands],
      permissions: [PermissionFlagsBits.Administrator],
    });
    buttons.push(
      new ButtonBuilder().setLabel('دعوة البوت').setEmoji('➕').setStyle(ButtonStyle.Link).setURL(inviteUrl)
    );

    const row = new ActionRowBuilder().addComponents(buttons);
    await interaction.editReply({ embeds: [embed], components: [row] });
  },
};
