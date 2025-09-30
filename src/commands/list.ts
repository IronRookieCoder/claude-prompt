import chalk from 'chalk';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { Logger } from '../utils/logger';

export async function listCommand(options: {
  scope?: string;
  format?: string;
  detailed?: boolean;
}): Promise<void> {
  const scope = (options.scope as Scope) || 'all';
  const format = options.format || 'table';
  const detailed = options.detailed || false;

  if (scope !== 'user' && scope !== 'project' && scope !== 'all') {
    Logger.error('scope参数必须是 user, project 或 all');
    process.exit(1);
  }

  const scopes: Scope[] = scope === 'all' ? ['user', 'project'] : [scope];

  for (const s of scopes) {
    Logger.log(chalk.bold(`\n=== ${s === 'user' ? '用户级' : '项目级'} ===\n`));

    const agents = await AgentManager.listAgents(s);
    const commands = await CommandManager.listCommands(s);
    const prompts = await PromptManager.listCustomPrompts(s);

    if (agents.length === 0 && commands.length === 0 && prompts.length === 0) {
      Logger.log('  (无已安装插件)');
      continue;
    }

    if (agents.length > 0) {
      Logger.log(chalk.cyan('Agents:'));
      for (const agent of agents) {
        if (format === 'json') {
          console.log(JSON.stringify(agent, null, 2));
        } else if (detailed) {
          Logger.log(`  - ${chalk.green(agent.name)}`);
          Logger.log(`    描述: ${agent.description}`);
          Logger.log(`    工具: ${agent.tools}`);
          Logger.log(`    模型: ${agent.model}`);
        } else {
          Logger.log(`  - ${chalk.green(agent.name)}: ${agent.description}`);
        }
      }
    }

    if (commands.length > 0) {
      Logger.log(chalk.cyan('\nCommands:'));
      for (const command of commands) {
        if (format === 'json') {
          console.log(JSON.stringify(command, null, 2));
        } else if (detailed) {
          Logger.log(`  - ${chalk.yellow(command.name)}`);
          Logger.log(`    描述: ${command.description}`);
          if (command['allowed-tools']) {
            Logger.log(`    允许工具: ${command['allowed-tools']}`);
          }
          if (command['argument-hint']) {
            Logger.log(`    参数提示: ${command['argument-hint']}`);
          }
        } else {
          Logger.log(`  - ${chalk.yellow(command.name)}: ${command.description}`);
        }
      }
    }

    if (prompts.length > 0) {
      Logger.log(chalk.cyan('\nPrompts:'));
      for (const prompt of prompts) {
        if (format === 'json') {
          console.log(JSON.stringify(prompt, null, 2));
        } else if (detailed) {
          Logger.log(`  - ${chalk.magenta(prompt.name)}`);
          if (prompt.description) {
            Logger.log(`    描述: ${prompt.description}`);
          }
          if (prompt.category) {
            Logger.log(`    分类: ${prompt.category}`);
          }
          if (prompt.tags && prompt.tags.length > 0) {
            Logger.log(`    标签: ${prompt.tags.join(', ')}`);
          }
        } else {
          const desc = prompt.description || '(无描述)';
          Logger.log(`  - ${chalk.magenta(prompt.name)}: ${desc}`);
        }
      }
    }
  }

  Logger.log('');
}