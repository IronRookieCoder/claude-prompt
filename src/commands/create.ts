import * as fs from 'fs-extra';
import * as path from 'path';
import inquirer from 'inquirer';
import { Logger } from '../utils/logger';

export async function createCommand(pluginName: string): Promise<void> {
  Logger.info(`创建插件: ${pluginName}`);

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'version',
      message: '版本号:',
      default: '1.0.0',
    },
    {
      type: 'input',
      name: 'description',
      message: '描述:',
      default: '我的自定义插件',
    },
    {
      type: 'input',
      name: 'author',
      message: '作者:',
      default: '',
    },
    {
      type: 'confirm',
      name: 'includeAgent',
      message: '是否包含Agent?',
      default: true,
    },
    {
      type: 'confirm',
      name: 'includeCommand',
      message: '是否包含Command?',
      default: true,
    },
  ]);

  const pluginDir = path.resolve(pluginName);
  await fs.ensureDir(pluginDir);

  // 创建plugin.json
  const manifest: any = {
    name: pluginName,
    version: answers.version,
    description: answers.description,
    author: answers.author,
  };

  if (answers.includeAgent) {
    manifest.agents = [
      {
        name: `${pluginName}-agent`,
        file: `agents/${pluginName}-agent.md`,
      },
    ];

    await fs.ensureDir(path.join(pluginDir, 'agents'));
    const agentContent = `---
name: ${pluginName}-agent
description: ${answers.description}
tools: Read, Grep, Glob, Bash
model: inherit
---

这是一个示例Agent。请编辑此文件以自定义Agent行为。
`;
    await fs.writeFile(path.join(pluginDir, `agents/${pluginName}-agent.md`), agentContent);
  }

  if (answers.includeCommand) {
    manifest.commands = [
      {
        name: pluginName,
        file: `commands/${pluginName}.md`,
      },
    ];

    await fs.ensureDir(path.join(pluginDir, 'commands'));
    const commandContent = `---
description: ${answers.description}
argument-hint: [参数]
model: claude-3-5-haiku-20241022
---

这是一个示例Command。请编辑此文件以自定义Command行为。

参数: $ARGUMENTS
`;
    await fs.writeFile(path.join(pluginDir, `commands/${pluginName}.md`), commandContent);
  }

  await fs.writeFile(
    path.join(pluginDir, 'plugin.json'),
    JSON.stringify(manifest, null, 2)
  );

  Logger.success(`插件 "${pluginName}" 创建成功!`);
  Logger.log(`\n位置: ${pluginDir}`);
  Logger.log('\n下一步:');
  Logger.log(`  1. cd ${pluginName}`);
  Logger.log('  2. 编辑 agents/*.md 或 commands/*.md');
  Logger.log(`  3. cpm install ./${pluginName} --scope=project`);
}