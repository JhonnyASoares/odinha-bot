import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  SlashCommandBuilder,
} from "discord.js";
import { getOrCreate } from "../models/guild";
import prisma from "../prisma";

export const data = new SlashCommandBuilder()
  .setName("combat")
  .setDescription("Iniciar um combate.");

export async function execute(interaction: ChatInputCommandInteraction) {
  if (!interaction.guildId || !interaction.guild) {
    return interaction.reply({
      content: "Esse comando só funciona em servidores.",
      ephemeral: true,
    });
  }

  let combatId: number | undefined;

  try {
    await interaction.deferReply();
    const message = await interaction.editReply({
      content: "Criando o painel de preparação do combate...",
    });

    await getOrCreate(interaction.guildId, interaction.guild.name);

    const combat = await prisma.combat.create({
      data: {
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        messageId: message.id,
        masterId: interaction.user.id,
        status: "PREPARING",
      },
    });
    combatId = combat.id;

    await interaction.editReply({
      content: null,
      embeds: [buildPreparationEmbed(combat.id, combat.masterId)],
    });
  } catch (error) {
    console.error("Erro ao criar combate:", error);

    const content = combatId
      ? `O combate #${combatId} foi criado, mas não consegui atualizar o Embed.`
      : "Não foi possível criar o combate. Confira os logs do bot.";

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply({ content, embeds: [] });
    } else {
      await interaction.reply({ content, ephemeral: true });
    }
  }
}

function buildPreparationEmbed(combatId: number, masterId: string) {
  return new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("⚔️ Combate em preparação")
    .setDescription(`Combate **#${combatId}**`)
    .addFields(
      { name: "Mestre", value: `<@${masterId}>`, inline: true },
      { name: "Status", value: "Preparando", inline: true },
      { name: "Jogadores", value: "Nenhum jogador adicionado." },
      { name: "Inimigos", value: "Nenhum inimigo adicionado." },
    );
}
