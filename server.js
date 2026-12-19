const express = require("express");
const bodyParser = require("body-parser");
const { runCode } = require("./executor");
const problems = require("./problems");

const app = express();
app.use(bodyParser.json());
app.use(express.static("../client"));

app.get("/problems", (req, res) => {
    res.json(problems);
});

app.post("/submit", async (req, res) => {
    const { code, language, problemId } = req.body;
    const problem = problems.find(p => p.id == problemId);

    let results = [];
    let passed = 0;

    for (let test of problem.testCases) {
        let output = await runCode(code, language, test.input);

        if (output.trim() === test.output.trim()) {
            passed++;
        }

        results.push({
            input: test.input,
            expected: test.output,
            got: output
        });
    }

    res.json({
        passed,
        total: problem.testCases.length,
        results,
        score: passed * problem.points
    });
});

app.listen(3000, () => console.log("Server running on port 3000"));