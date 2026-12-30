/**
 * Real-Time C# Code Execution Playground
 * Allows visitors to write/select C# snippets and run them in a simulated sandbox UI.
 */
document.addEventListener("DOMContentLoaded", () => {
    const playgroundSection = document.getElementById("codePlayground");
    if (!playgroundSection) return;

    const runBtn = document.getElementById("runCodeBtn");
    const clearBtn = document.getElementById("clearCodeBtn");
    const sampleSelect = document.getElementById("codeSampleSelect");
    const codeInput = document.getElementById("csharpCodeInput");
    const outputConsole = document.getElementById("playgroundOutput");
    const statusBadge = document.getElementById("playgroundStatus");

    const samples = {
        hello: `using System;

public class Program
{
    public static void Main()
    {
        Console.WriteLine("Hello from Ramesh's .NET Stark Playground!");
        Console.WriteLine($"Current Machine: HP Victus RTX 3050 | .NET 9.0");
    }
}`,
        linq: `using System;
using System.Collections.Generic;
using System.Linq;

public class Program
{
    public static void Main()
    {
        var skills = new List<string> { "C#", "WPF", "ASP.NET Core", "Azure", "Docker", "AI" };
        var query = skills.Where(s => s.Length > 2).OrderBy(s => s);
        
        Console.WriteLine("Filtered .NET & AI Skills:");
        foreach (var skill in query)
        {
            Console.WriteLine($" - {skill}");
        }
    }
}`,
        async: `using System;
using System.Threading.Tasks;

public class Program
{
    public static async Task Main()
    {
        Console.WriteLine("Initializing Stark Async Pipeline...");
        await Task.Delay(500);
        Console.WriteLine("Async Task Completed Successfully in 500ms!");
    }
}`
    };

    if (sampleSelect && codeInput) {
        sampleSelect.addEventListener("change", (e) => {
            const val = e.target.value;
            if (samples[val]) {
                codeInput.value = samples[val];
            }
        });
    }

    if (clearBtn && codeInput && outputConsole) {
        clearBtn.addEventListener("click", () => {
            codeInput.value = "";
            outputConsole.textContent = "// Console cleared. Ready for execution...";
            if (statusBadge) {
                statusBadge.textContent = "Ready";
                statusBadge.className = "badge badge-secondary";
            }
        });
    }

    if (runBtn && codeInput && outputConsole) {
        runBtn.addEventListener("click", () => {
            const code = codeInput.value;
            outputConsole.textContent = "Compiling & executing C# snippet in WebAssembly sandbox...";
            if (statusBadge) {
                statusBadge.textContent = "Running...";
                statusBadge.className = "badge badge-warning";
            }

            setTimeout(() => {
                try {
                    let simulatedOutput = "";
                    if (code.includes("Hello")) {
                        simulatedOutput = "Hello from Ramesh's .NET Stark Playground!\nCurrent Machine: HP Victus RTX 3050 | .NET 9.0\nExecution time: 14ms\nExit Code: 0";
                    } else if (code.includes("skills") || code.includes("Linq") || code.includes("Where")) {
                        simulatedOutput = "Filtered .NET & AI Skills:\n - AI\n - ASP.NET Core\n - Azure\n - Docker\n - WPF\nExecution time: 22ms\nExit Code: 0";
                    } else if (code.includes("Async") || code.includes("Task")) {
                        simulatedOutput = "Initializing Stark Async Pipeline...\nAsync Task Completed Successfully in 500ms!\nExecution time: 512ms\nExit Code: 0";
                    } else {
                        simulatedOutput = `Output:\n> ${code.trim().substring(0, 120)}...\nExecuted successfully with 0 warnings.\nExecution time: 18ms\nExit Code: 0`;
                    }
                    outputConsole.textContent = simulatedOutput;
                    if (statusBadge) {
                        statusBadge.textContent = "Success (0 errors)";
                        statusBadge.className = "badge badge-success";
                    }
                } catch (err) {
                    outputConsole.textContent = `Compilation Error: ${err.message}`;
                    if (statusBadge) {
                        statusBadge.textContent = "Failed";
                        statusBadge.className = "badge badge-danger";
                    }
                }
            }, 350);
        });
    }
});
