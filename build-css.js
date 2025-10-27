const { exec } = require('child_process');
const path = require('path');

// Build Tailwind CSS
exec(
  `npx tailwindcss -i ${path.join(__dirname, 'src', 'input.css')} -o ${path.join(__dirname, 'dist', 'output.css')}`,
  (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error.message}`);
      return;
    }
    
    if (stderr) {
      console.error(`Stderr: ${stderr}`);
      return;
    }
    
    console.log(`Stdout: ${stdout}`);
  }
);