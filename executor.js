const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

function runCode(code, language, input) {
    return new Promise((resolve) => {

        const tempDir = path.join(__dirname, "../temp");

        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir);
        }

        const fileName = path.join(tempDir, `code_${Date.now()}`);

        // ================= C++ =================
        if (language === "cpp") {

            fs.writeFileSync(`${fileName}.cpp`, code);

            const compileCmd = `"C:\\msys64\\mingw64\\bin\\g++.exe" "${fileName}.cpp" -o "${fileName}.exe"`;

            exec(compileCmd, (err) => {

                if (err) {
                    console.log("❌ Compile Error:", err);
                    return resolve("Compilation Error");
                }

                const runProcess = exec(`"${fileName}.exe"`, { timeout: 5000 }, (err, stdout, stderr) => {

                    if (err) {
                        console.log("❌ Runtime Error:", err);
                        return resolve("Runtime Error / Timeout");
                    }

                    if (stderr) {
                        console.log("❌ STDERR:", stderr);
                        return resolve(stderr);
                    }

                    resolve(stdout.trim());
                });

                // 🔥 INPUT HANDLING (SAFE)
                runProcess.stdin.write(input + "\n");
                runProcess.stdin.end();
            });
        }

        // ================= PYTHON =================
        else if (language === "python") {

            fs.writeFileSync(`${fileName}.py`, code);

            const runProcess = exec(`python "${fileName}.py"`, { timeout: 5000 }, (err, stdout, stderr) => {

                if (err) return resolve("Runtime Error / Timeout");
                if (stderr) return resolve(stderr);

                resolve(stdout.trim());
            });

            runProcess.stdin.write(input + "\n");
            runProcess.stdin.end();
        }
    });
}

module.exports = { runCode };