#!/usr/bin/env node
import { TurboForgeToolService, type TurboForgeToolServiceOptions } from "./toolService.js";

interface ParsedCli {
  command: string[];
  options: TurboForgeToolServiceOptions & {
    json: boolean;
    overwrite: boolean;
  };
}

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));
  const service = new TurboForgeToolService({
    repositoryRoot: parsed.options.repositoryRoot,
    projectRoot: parsed.options.projectRoot,
    actor: parsed.options.actor ?? "turboforge-cli"
  });

  const [area, action, value, ...rest] = parsed.command;
  if (!area || area === "help" || area === "--help" || area === "-h") {
    printUsage();
    return;
  }

  if (area === "status") {
    printResult(await service.projectStatus(), parsed.options.json);
    return;
  }

  if (area === "project" && action === "init-civilization-engine") {
    printResult(await service.initializeCivilizationEngine({ overwrite: parsed.options.overwrite }), parsed.options.json);
    return;
  }

  if ((area === "specs" || area === "requirements") && action === "list") {
    printResult(await service.listSpecifications(), parsed.options.json);
    return;
  }

  if ((area === "specs" || area === "requirements") && action === "get" && value) {
    printResult(await service.getSpecification(value), parsed.options.json);
    return;
  }

  if (area === "gates" && action === "list") {
    printResult(await service.listGates(), parsed.options.json);
    return;
  }

  if (area === "gates" && action === "check" && value) {
    printResult(await service.checkGate(value), parsed.options.json);
    return;
  }

  if (area === "audit" && action === "append") {
    const summary = [value, ...rest].filter(Boolean).join(" ");
    const auditResult = await service.appendAudit({
      tool: "turboforge.audit.append",
      command: parsed.command.join(" "),
      inputSummary: "Manual CLI audit append.",
      outputSummary: summary || "No output summary provided.",
      status: "ok"
    });
    printResult(auditResult, parsed.options.json);
    return;
  }

  if (area === "geometry" && action === "build" && value) {
    const outputDir = rest[0];
    if (!outputDir) {
      throw new Error("geometry build requires: turboforge geometry build <geometry-ir.json> <output-dir>");
    }
    printResult(
      await service.buildGeometry({
        geometryIrPath: value,
        outputDir
      }),
      parsed.options.json
    );
    return;
  }

  if (area === "geometry" && action === "check" && value) {
    printResult(
      await service.checkGeometry({
        outputDir: value,
        geometryIrPath: rest[0]
      }),
      parsed.options.json
    );
    return;
  }

  throw new Error(`Unknown command: ${parsed.command.join(" ")}`);
}

function parseArgs(args: string[]): ParsedCli {
  const command: string[] = [];
  const options: ParsedCli["options"] = {
    json: true,
    overwrite: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--root") {
      options.repositoryRoot = requireOptionValue(args, ++index, "--root");
    } else if (arg === "--project") {
      options.projectRoot = requireOptionValue(args, ++index, "--project");
    } else if (arg === "--actor") {
      options.actor = requireOptionValue(args, ++index, "--actor");
    } else if (arg === "--pretty") {
      options.json = false;
    } else if (arg === "--overwrite") {
      options.overwrite = true;
    } else {
      command.push(arg);
    }
  }

  return { command, options };
}

function requireOptionValue(args: string[], index: number, option: string): string {
  const value = args[index];
  if (!value || value.startsWith("--")) {
    throw new Error(`${option} requires a value.`);
  }

  return value;
}

function printResult(result: unknown, pretty: boolean): void {
  if (!pretty) {
    console.log(formatPretty(result));
    return;
  }

  console.log(JSON.stringify(result, null, 2));
}

function formatPretty(result: unknown): string {
  if (!result || typeof result !== "object") {
    return String(result);
  }

  return Object.entries(result)
    .filter(([key]) => key !== "content")
    .map(([key, value]) => `${key}: ${typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)}`)
    .join("\n");
}

function printUsage(): void {
  console.log(`TurboForge CLI

Usage:
  turboforge status [--root <repo>] [--project <project>]
  turboforge project init-civilization-engine [--overwrite]
  turboforge specs list
  turboforge specs get <id>
  turboforge requirements list
  turboforge requirements get <id>
  turboforge gates list
  turboforge gates check <gate>
  turboforge geometry build <geometry-ir.json> <output-dir>
  turboforge geometry check <output-dir> [geometry-ir.json]
  turboforge audit append <summary>

Options:
  --root <repo>       Repository root. Defaults to walking up from cwd.
  --project <path>    Project workspace. Defaults to <repo>/project/current.
  --actor <name>      Audit actor. Defaults to turboforge-cli.
  --pretty            Print a compact text view instead of JSON.
  --overwrite         Replace existing generated Civilization Engine starter files.
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
