import chalk from 'chalk';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { Logger } from '../utils/logger';

export async function viewCommand(
  type: string,
  name: string | undefined,
  options: {
    scope?: string;
    local?: boolean;
  }
): Promise<void> {
  const scope = (options.scope as Scope) || 'user';
  const local = options.local || false;

  if (scope !== 'user' && scope !== 'project') {
    Logger.error('scope参数必须是 user 或 project');
    process.exit(1);
  }

  if (type !== 'agent' && type !== 'command' && type !== 'prompt') {
    Logger.error('type参数必须是 agent, command 或 prompt');
    process.exit(1);
  }

  // 检查 name 参数
  if ((type === 'agent' || type === 'command') && !name) {
    Logger.error(`${type} 类型需要提供名称参数`);
    process.exit(1);
  }

  try {
    let content: string;

    if (type === 'agent' && name) {
      content = await AgentManager.viewAgent(name, scope);
      Logger.log(chalk.bold.green(`\n=== Agent: ${name} (${scope}) ===\n`));
    } else if (type === 'command' && name) {
      content = await CommandManager.viewCommand(name, scope);
      Logger.log(chalk.bold.yellow(`\n=== Command: ${name} (${scope}) ===\n`));
    } else if (type === 'prompt') {
      // 如果提供了 name，则查看 .claude/prompts/ 中的自定义 prompt
      if (name) {
        content = await PromptManager.viewCustomPrompt(name, scope);
        Logger.log(chalk.bold.magenta(`\n=== Prompt: ${name} (${scope}) ===\n`));
      } else {
        // 否则查看 CLAUDE.md 或 CLAUDE.local.md
        content = await PromptManager.viewPrompt(scope, local);
        const fileName = local ? 'CLAUDE.local.md' : 'CLAUDE.md';
        Logger.log(chalk.bold.blue(`\n=== ${fileName} (${scope}) ===\n`));
      }
    } else {
      Logger.error('无效的命令参数');
      process.exit(1);
    }

    Logger.log(content);
    Logger.log('');
  } catch (error) {
    Logger.error((error as Error).message);
    process.exit(1);
  }
}