#!/usr/bin/env node

const { Command } = require('commander');
const figlet = require('figlet');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');

const program = new Command();

program
  .name('create-lazor-dapp')
  .description('A CLI to create a new lazor dapp from a template')
  .version('1.0.0');

const TEMPLATES = {
    'vite': 'lazorkit-starter-vite',
    'next': 'lazorkit-demo-next',
    'expo': 'lazorkit-starter-expo',
    'vite-adapter': 'lazorkit-vite-adapter',
};

Object.keys(TEMPLATES).forEach(templateName => {
    program.option(`--${templateName}-template`, `Clone the ${templateName} template`);
});

program.parse(process.argv);

const options = program.opts();
const selectedTemplate = Object.keys(TEMPLATES).find(templateName => options[`${templateName}Template`]);

if (!selectedTemplate) {
    console.error('Error: Please specify a template to use.');
    program.help();
    process.exit(1);
}

async function main() {
    const { default: chalk } = await import('chalk');
    const { default: ora } = await import('ora');

    console.log(
        chalk.blue(
            figlet.textSync('Lazorkit', {
                font: 'Big',
                horizontalLayout: 'full',
                verticalLayout: 'default',
                width: 80,
                whitespaceBreak: true
            })
        )
    );


    const templateDir = TEMPLATES[selectedTemplate];
    const sourcePath = path.join(__dirname, 'library', templateDir);
    const destinationPath = path.join(process.cwd(), `my-${templateDir}`);

    const cloningSpinner = ora(`Cloning ${selectedTemplate} template...`).start();

    try {
        fs.mkdirSync(destinationPath, { recursive: true });
        execSync(`rsync -a ${sourcePath}/ ${destinationPath}`);
        cloningSpinner.succeed('Template cloned successfully!');
    } catch (error) {
        cloningSpinner.fail(`Error cloning template: ${error.message}`);
        process.exit(1);
    }

    const installingSpinner = ora('Installing dependencies...').start();

    try {
        execSync('npm install', { cwd: destinationPath, stdio: 'pipe' });
        installingSpinner.succeed('Dependencies installed successfully!');
    } catch (error) {
        installingSpinner.fail(`Error installing dependencies: ${error.message}`);
        process.exit(1);
    }

    console.log(`\nSuccessfully created ${templateDir} at ${destinationPath}`);
    console.log('Inside that directory, you can run the following command:');
    console.log(chalk.cyan(`  npm run dev`));
    console.log('    Starts the development server.');
    console.log('We suggest that you begin by typing:');
    console.log(chalk.cyan(`  cd ${`my-${templateDir}`}`));
    console.log(chalk.cyan(`  npm run dev`));
}

main();
