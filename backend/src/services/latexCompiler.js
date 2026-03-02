const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const { promisify } = require('util');

const execPromise = promisify(exec);

class LatexCompiler {
  constructor() {
    this.tempDir = path.join(__dirname, '../temp');
    this.ensureTempDir();
  }

  async ensureTempDir() {
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      console.error('Error creating temp directory:', error);
    }
  }

  /**
   * Compile LaTeX code to PDF
   * @param {string} latexCode - The LaTeX source code
   * @param {string} resumeId - Unique identifier for the resume
   * @returns {Promise<Buffer>} - PDF file buffer
   */
  async compileToPDF(latexCode, resumeId) {
    const timestamp = Date.now();
    const fileName = `resume_${resumeId}_${timestamp}`;
    const texFile = path.join(this.tempDir, `${fileName}.tex`);
    const pdfFile = path.join(this.tempDir, `${fileName}.pdf`);

    try {
      // Write LaTeX code to temporary .tex file
      await fs.writeFile(texFile, latexCode, 'utf-8');

      // Check if pdflatex is available
      try {
        await execPromise('pdflatex --version');
      } catch (error) {
        throw new Error(
          'pdflatex not found. Please install TeX Live or MiKTeX on your system.'
        );
      }

      // Compile LaTeX to PDF (run twice for proper references)
      const compileCommand = `pdflatex -interaction=nonstopmode -output-directory="${this.tempDir}" "${texFile}"`;
      
      try {
        // First compilation
        await execPromise(compileCommand);
        // Second compilation for references
        await execPromise(compileCommand);
      } catch (compileError) {
        // Even if there are warnings, check if PDF was created
        const pdfExists = await this.fileExists(pdfFile);
        if (!pdfExists) {
          // Read the log file for detailed errors
          const logFile = path.join(this.tempDir, `${fileName}.log`);
          let errorDetails = 'LaTeX compilation failed.';
          
          try {
            const logContent = await fs.readFile(logFile, 'utf-8');
            // Extract error lines from log
            const errorLines = logContent
              .split('\n')
              .filter(line => line.includes('!') || line.includes('Error'))
              .slice(0, 10)
              .join('\n');
            
            if (errorLines) {
              errorDetails = `LaTeX compilation errors:\n${errorLines}`;
            }
          } catch (logError) {
            // Log file not found or unreadable
          }

          throw new Error(errorDetails);
        }
      }

      // Read the generated PDF
      const pdfBuffer = await fs.readFile(pdfFile);

      // Cleanup temporary files
      await this.cleanup(fileName);

      return pdfBuffer;
    } catch (error) {
      // Cleanup on error
      await this.cleanup(fileName);
      throw error;
    }
  }

  /**
   * Check if a file exists
   */
  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Cleanup temporary files
   */
  async cleanup(fileName) {
    const extensions = ['.tex', '.pdf', '.aux', '.log', '.out', '.toc'];
    const cleanupPromises = extensions.map(ext => {
      const file = path.join(this.tempDir, `${fileName}${ext}`);
      return fs.unlink(file).catch(() => {}); // Ignore errors
    });

    await Promise.all(cleanupPromises);
  }

  /**
   * Clean all old temporary files (older than 1 hour)
   */
  async cleanOldFiles() {
    try {
      const files = await fs.readdir(this.tempDir);
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;

      for (const file of files) {
        const filePath = path.join(this.tempDir, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.mtimeMs > oneHour) {
          await fs.unlink(filePath).catch(() => {});
        }
      }
    } catch (error) {
      console.error('Error cleaning old files:', error);
    }
  }
}

// Create singleton instance
const latexCompiler = new LatexCompiler();

// Clean old files every hour
setInterval(() => {
  latexCompiler.cleanOldFiles();
}, 60 * 60 * 1000);

module.exports = latexCompiler;
