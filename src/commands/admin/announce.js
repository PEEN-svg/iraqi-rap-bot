const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { baseEmbed, successEmbed, isValidHttpUrl, errorEmbed, eph } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('إرسال إعلان رسمي بتنسيق احترافي')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption((opt) => opt.setName('title').setDescription('عنوان الإعلان').setRequired(true).setMaxLength(150))
    .addStringOption((opt) => opt.setName('message').setDescription('نص الإعلان (استخدم \\n لسطر جديد)').setRequired(true).setMaxLength(3500))
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('القناة (افتراضياً الحالية)').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
    )
    .addRoleOption((opt) => opt.setName('ping').setDescription('منشن رول مع الإعلان (اختياري)'))
    .addStringOption((opt) => opt.setName('image').setDescription('رابط صورة مرفقة (اختياري)')),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const rawMessage = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const pingRole = interaction.options.getRole('ping');
    const imageUrl = interaction.options.getString('image');

    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      return interaction.reply(eph({ embeds: [errorEmbed('رابط الصورة غير صالح. لازم يبدأ بـ `http://` أو `https://`.')] }));
    }

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`📢 ${title}`)
      .setDescription(rawMessage.replace(/\\n/g, '\n'))
      .setAuthor({ name: interaction.guild.name, iconURL: interaction.guild.iconURL() || undefined });

    if (imageUrl) embed.setImage(imageUrl);

    await channel.send({
      content: pingRole ? `${pingRole}` : undefined,
      embeds: [embed],
    });

    await interaction.reply(eph({ embeds: [successEmbed(`تم إرسال الإعلان في ${channel}.`)] }));
  },
};
