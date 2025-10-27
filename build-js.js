import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const watchMode = process.argv.includes('--watch');
const watchFlag = watchMode ? '--watch' : '';

exec(
  `npx babel ${path.join(__dirname, 'src', 'popia-app.jsx')} --out-file ${path.join(__dirname, 'dist', 'popia-app.js')} --presets @babel/preset-react ${watchFlag}`,
  (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error.message}`);
      return;
    }
    
    if (stderr && !watchMode) {
      console.error(`Stderr: ${stderr}`);
      return;
    }
    
    console.log(`Successfully compiled JSX to JavaScript${watchMode ? ' (watching for changes)' : ''}`);
    if (stdout) console.log(`Stdout: ${stdout}`);
  }
);