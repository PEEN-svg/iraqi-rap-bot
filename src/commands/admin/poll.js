const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { baseEmbed, successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

const NUMBER_EMOJIS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('إنشاء تصويت تفاعلي للأعضاء')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption((opt) => opt.setName('question').setDescription('سؤال التصويت').setRequired(true).setMaxLength(250))
    .addStringOption((opt) =>
      opt.setName('options').setDescription('الخيارات مفصولة بعلامة | (مثال: تراب | دريل | بوم باب)').setRequired(true)
    )
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('القناة (افتراضياً الحالية)').addChannelTypes(ChannelType.GuildText)
    ),

  async execute(interaction) {
    const question = interaction.options.getString('question');
    const optionsRaw = interaction.options.getString('options');
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    const options = optionsRaw
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    if (options.length < 2) {
      return interaction.reply(eph({ embeds: [errorEmbed('لازم تضيف خيارين على الأقل مفصولين بعلامة `|`.')] }));
    }

    const embed = baseEmbed(COLORS.INFO)
      .setTitle(`📊 ${question}`)
      .setDescription(options.map((opt, idx) => `${NUMBER_EMOJIS[idx]}  **${opt}**`).join('\n\n'))
      .setAuthor({ name: `تصويت من ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });

    const msg = await channel.send({ embeds: [embed] });
    for (let i = 0; i < options.length; i += 1) {
      await msg.react(NUMBER_EMOJIS[i]).catch(() => {});
    }

    await interaction.reply(eph({ embeds: [successEmbed(`تم نشر التصويت في ${channel}.`)] }));
  },
};
