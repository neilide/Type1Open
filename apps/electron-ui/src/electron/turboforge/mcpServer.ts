import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { TurboForgeToolService, type TurboForgeToolServiceOptions } from "./toolService.js";

export function createTurboForgeMcpServer(options: TurboForgeToolServiceOptions = {}): McpServer {
  const service = new TurboForgeToolService({
    ...options,
    actor: options.actor ?? "turboforge-mcp"
  });

  const server = new McpServer({
    name: "turboforge",
    version: "0.1.0"
  });

  server.registerTool(
    "turboforge.project.status",
    {
      title: "TurboForge project status",
      description: "Report repository, project workspace, instruction file, and tool surface status."
    },
    async () => jsonResponse(await service.projectStatus())
  );

  server.registerTool(
    "turboforge.project.init_civilization_engine",
    {
      title: "Initialize Civilization Engine workspace",
      description:
        "Create the public-safe Civilization Engine mega spec, Brayton Loop roadmap, safety boundaries, approval artifacts, and 1:10 print-model README skeleton.",
      inputSchema: {
        overwrite: z.boolean().optional()
      }
    },
    async ({ overwrite }) => jsonResponse(await service.initializeCivilizationEngine({ overwrite: overwrite ?? false }))
  );

  server.registerTool(
    "turboforge.spec.list",
    {
      title: "List TurboForge specifications",
      description: "List repository and project-manifest specifications."
    },
    async () => jsonResponse(await service.listSpecifications())
  );

  server.registerTool(
    "turboforge.spec.get",
    {
      title: "Get TurboForge specification",
      description: "Get a specification by id, serial, path, or root-spec.",
      inputSchema: {
        id: z.string().min(1)
      }
    },
    async ({ id }) => jsonResponse(await service.getSpecification(id))
  );

  server.registerTool(
    "turboforge.requirements.list",
    {
      title: "List TurboForge requirements",
      description: "List current requirements through the existing specification surface."
    },
    async () => jsonResponse(await service.listSpecifications())
  );

  server.registerTool(
    "turboforge.gate.list",
    {
      title: "List TurboForge gates",
      description: "List known Phase 1 approval gates and approval artifact locations."
    },
    async () => jsonResponse(await service.listGates())
  );

  server.registerTool(
    "turboforge.gate.check",
    {
      title: "Check TurboForge gate",
      description: "Check whether a Phase 1 gate has required manifest artifacts and approval state.",
      inputSchema: {
        gate: z.string().min(1)
      }
    },
    async ({ gate }) => jsonResponse(await service.checkGate(gate))
  );

  server.registerTool(
    "turboforge.audit.append",
    {
      title: "Append TurboForge audit record",
      description: "Append an explicit audit record to the current project logs.",
      inputSchema: {
        inputSummary: z.string().min(1),
        outputSummary: z.string().min(1),
        status: z.enum(["ok", "warning", "error"]).optional(),
        tool: z.string().optional(),
        command: z.string().optional(),
        artifactsTouched: z.array(z.string()).optional(),
        errors: z.array(z.string()).optional()
      }
    },
    async (input) =>
      jsonResponse(
        await service.appendAudit({
          tool: input.tool ?? "turboforge.audit.append",
          command: input.command,
          inputSummary: input.inputSummary,
          outputSummary: input.outputSummary,
          status: input.status ?? "ok",
          artifactsTouched: input.artifactsTouched,
          errors: input.errors
        })
      )
  );

  return server;
}

export async function startTurboForgeMcpServer(options: TurboForgeToolServiceOptions = {}): Promise<void> {
  const server = createTurboForgeMcpServer(options);
  await server.connect(new StdioServerTransport());
}

function jsonResponse(value: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(value, null, 2)
      }
    ]
  };
}

function parseServerArgs(args: string[]): TurboForgeToolServiceOptions {
  const options: TurboForgeToolServiceOptions = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--root") {
      options.repositoryRoot = requireOptionValue(args, ++index, "--root");
    } else if (arg === "--project") {
      options.projectRoot = requireOptionValue(args, ++index, "--project");
    } else if (arg === "--actor") {
      options.actor = requireOptionValue(args, ++index, "--actor");
    }
  }

  return options;
}

function requireOptionValue(args: string[], index: number, option: string): string {
  const value = args[index];
  if (!value || value.startsWith("--")) {
    throw new Error(`${option} requires a value.`);
  }

  return value;
}

const isDirectRun = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirectRun) {
  startTurboForgeMcpServer(parseServerArgs(process.argv.slice(2))).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
