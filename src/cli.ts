import { Command } from 'commander';
import { installCommand } from './commands/install';
import { uninstallCommand } from './commands/uninstall';
import { listCommand } from './commands/list';
import { exportCommand, exportPromptCommand } from './commands/export';
import { importCommand } from './commands/import';
import { createCommand } from './commands/create';
import { serveCommand } from './commands/serve';
import { viewCommand } from './commands/view';

const program = new Command();

program
  .name('cpm')
  .description('Claude Plugin Manager - 管理Claude Code的agents、commands和prompts')
  .version('0.1.0');

program
  .command('install <plugins...>')
  .description('安装插件')
  .option('--scope <scope>', '安装范围: user 或 project', 'user')
  .option('--force', '强制覆盖已存在的插件', false)
  .action(installCommand);

program
  .command('uninstall <plugins...>')
  .description('卸载插件')
  .option('--scope <scope>', '卸载范围: user 或 project', 'user')
  .action(uninstallCommand);

program
  .command('list')
  .description('列出已安装的插件')
  .option('--scope <scope>', '查看范围: user, project 或 all', 'all')
  .option('--format <format>', '输出格式: table 或 json', 'table')
  .option('--detailed', '显示详细信息', false)
  .action(listCommand);

program
  .command('view <type> [name]')
  .description('查看配置内容 (type: agent|command|prompt, name: 配置名称)')
  .option('--scope <scope>', '查看范围: user 或 project', 'user')
  .option('--local', '查看 CLAUDE.local.md (仅用于 prompt 类型)', false)
  .action(viewCommand);

program
  .command('export')
  .description('导出配置')
  .option('--output <file>', '输出文件名', 'cpm-export.json')
  .option('--scope <scope>', '导出范围: user, project 或 all', 'all')
  .option('--format <format>', '导出格式: json 或 zip', 'json')
  .option('--include-prompts', '包含 CLAUDE.md 文件', false)
  .action(exportCommand);

program
  .command('export-prompt')
  .description('导出 CLAUDE.md 或 CLAUDE.local.md')
  .option('--output <file>', '输出文件名')
  .option('--scope <scope>', '导出范围: user 或 project', 'user')
  .option('--local', '导出 CLAUDE.local.md', false)
  .action(exportPromptCommand);

program
  .command('import <config-file>')
  .description('导入配置')
  .option('--scope <scope>', '导入到: user 或 project', 'user')
  .action(importCommand);

program
  .command('create <plugin-name>')
  .description('创建插件模板')
  .action(createCommand);

program
  .command('ui')
  .description('启动Web管理界面')
  .option('--port <port>', '端口号', '3000')
  .action((options) => {
    serveCommand({ port: parseInt(options.port, 10) });
  });

program.parse(process.argv);