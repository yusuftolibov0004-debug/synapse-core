import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface ExecutionResult {
  success: boolean;
  output: string;
  error: string;
}

export class Sandbox {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(process.cwd(), 'data', 'sandbox');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  run(code: string): ExecutionResult {
    const fileName = `temp_${Date.now()}.js`;
    const filePath = path.join(this.tempDir, fileName);

    fs.writeFileSync(filePath, code);

    try {
      const output = execSync(`node "${filePath}"`, {
        timeout: 5000,
        encoding: 'utf-8',
      });

      fs.unlinkSync(filePath);
      return { success: true, output: output.trim(), error: '' };
    } catch (err: any) {
      fs.unlinkSync(filePath);
      return {
        success: false,
        output: '',
        error: err.stderr?.toString() || err.message || 'Noma\'lum xato',
      };
    }
  }
}