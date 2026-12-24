import os
import random
import discord
from discord.ext import commands

intents = discord.Intents.default()
intents.messages = True
intents.reactions = True
intents.guilds = True
intents.members = True

bot = commands.Bot(command_prefix='!', intents=intents)

banned_words = ['badword1', 'badword2']
role_name = 'Member'
role_emoji = '⭐'

@bot.event
async def on_ready():
    print(f'Logged in as {bot.user}')

@bot.event
async def on_message(message):
    if message.author.bot:
        return
    if any(bw.lower() in message.content.lower() for bw in banned_words):
        await message.delete()
        await message.channel.send(f'{message.author.mention} пост удалён за нарушение правил.', delete_after=5)
    await bot.process_commands(message)

@bot.event
async def on_raw_reaction_add(payload):
    if payload.emoji.name != role_emoji:
        return
    guild = bot.get_guild(payload.guild_id)
    if not guild:
        return
    member = guild.get_member(payload.user_id)
    if not member:
        return
    role = discord.utils.get(guild.roles, name=role_name)
    if role and role not in member.roles:
        await member.add_roles(role)
        await member.send(f'Роль "{role_name}" добавлена на сервер {guild.name}')

@bot.command(name='coin')
async def coin(ctx):
    result = random.choice(['Орёл', 'Решка'])
    await ctx.send(f'💰 Монетка крутится... **{result}**')

if __name__ == '__main__':
    bot.run(os.getenv('DISCORD_TOKEN'))
