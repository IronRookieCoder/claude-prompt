import * as fs from 'fs-extra';
import * as path from 'path';
import * as os from 'os';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { Logger } from '../utils/logger';

export async function importCommand(
  configFile: string,
  options: { scope?: string }
): Promise<void> {
  const scope: Scope = (options.scope as Scope) || 'user';

  if (scope !== 'user' && scope !== 'project') {
    Logger.error('scope参数必须是 user 或 project');
    process.exit(1);
  }

  if (!(await fs.pathExists(configFile))) {
    Logger.error(`配置文件不存在: ${configFile}`);
    process.exit(1);
  }

  Logger.info(`正在从 ${configFile} 导入配置...`);

  const content = await fs.readFile(configFile, 'utf-8');
  const data = JSON.parse(content);

  // 导入agents
  if (data.agents && Array.isArray(data.agents)) {
    for (const agentData of data.agents) {
      try {
        // 创建临时文件
        const tempPath = path.join(os.tmpdir(), `${agentData.name}.md`);
        const agentContent = AgentManager.formatAgentToMarkdown(agentData);
        await fs.writeFile(tempPath, agentContent, 'utf-8');

        await AgentManager.installAgent(agentData.name, tempPath, scope);
        await fs.remove(tempPath);

        Logger.success(`Agent "${agentData.name}" 导入成功`);
      } catch (error: any) {
        Logger.error(`Agent "${agentData.name}" 导入失败: ${error.message}`);
      }
    }
  }

  // 导入commands
  if (data.commands && Array.isArray(data.commands)) {
    for (const commandData of data.commands) {
      try {
        // 创建临时文件
        const tempPath = path.join(os.tmpdir(), `${commandData.name}.md`);
        const commandContent = CommandManager.formatCommandToMarkdown(commandData);
        await fs.writeFile(tempPath, commandContent, 'utf-8');

        await CommandManager.installCommand(commandData.name, tempPath, scope);
        await fs.remove(tempPath);

        Logger.success(`Command "${commandData.name}" 导入成功`);
      } catch (error: any) {
        Logger.error(`Command "${commandData.name}" 导入失败: ${error.message}`);
      }
    }
  }

  Logger.success('配置导入完成');
}