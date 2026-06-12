import type {
  AnalysisConfig,
  AnalysisDomain,
  AnalysisPlugin,
  AnalysisRequest,
  CfdAnalysisConfig,
  FeaAnalysisConfig,
  GeometryManifest,
  NeutronAnalysisConfig,
  SolverHardwareProfile
} from "./types.js";

export const analysisPlugins: AnalysisPlugin[] = [
  {
    id: "fea-calculix-scaffold",
    name: "FEA Stress Scaffold",
    domain: "fea",
    description: "Generates a CalculiX-style structural analysis package from TurboForge rotor geometry.",
    solverName: "CalculiX",
    runnerScript: "analysis-runners/fea/mock-runner.mjs",
    supportedInputs: ["Parasolid .x_t", "SolidWorks .SLDPRT"],
    supportedHardwareModes: ["cpu_serial", "cpu_threaded", "mpi"],
    defaultHardwareMode: "cpu_threaded",
    status: "scaffold"
  },
  {
    id: "cfd-openfoam-scaffold",
    name: "CFD Flow Scaffold",
    domain: "cfd",
    description: "Prepares an OpenFOAM/SU2-style case folder for rotor flow-domain setup.",
    solverName: "OpenFOAM or SU2",
    runnerScript: "analysis-runners/cfd/mock-runner.mjs",
    supportedInputs: ["Parasolid .x_t"],
    supportedHardwareModes: ["cpu_threaded", "mpi", "gpu_cuda", "remote"],
    defaultHardwareMode: "mpi",
    status: "scaffold"
  },
  {
    id: "neutron-openmc-scaffold",
    name: "Neutron Transport Scaffold",
    domain: "neutron",
    description: "Creates an OpenMC-style transport model package using simplified geometry and material tallies.",
    solverName: "OpenMC",
    runnerScript: "analysis-runners/neutron/mock-runner.mjs",
    supportedInputs: ["Geometry manifest", "Simplified material map"],
    supportedHardwareModes: ["cpu_threaded", "mpi", "gpu_cuda", "remote"],
    defaultHardwareMode: "cpu_threaded",
    status: "scaffold"
  }
];

export const defaultAnalysisHardwareProfile: SolverHardwareProfile = {
  mode: "cpu_threaded",
  cpuThreads: Math.max(1, Math.min(8, navigatorHardwareConcurrency())),
  mpiRanks: 1,
  gpuDevice: 0,
  memoryLimitGb: 16
};

export const defaultFeaConfig: FeaAnalysisConfig = {
  material: {
    name: "Ti-6Al-4V",
    youngModulusGpa: 113.8,
    poissonRatio: 0.342,
    densityKgM3: 4430
  },
  constraints: {
    fixedFacesHint: "Constrain shaft bore cylindrical faces."
  },
  loads: {
    rotationalSpeedRpm: 12000,
    pressureLoadPa: 0
  },
  mesh: {
    elementSizeMm: 18,
    order: "quadratic"
  }
};

export const defaultCfdConfig: CfdAnalysisConfig = {
  fluid: {
    name: "Air",
    densityKgM3: 1.225,
    dynamicViscosityPaS: 0.0000181
  },
  boundaries: {
    inletTotalPressurePa: 101325,
    outletStaticPressurePa: 100000,
    rotationalSpeedRpm: 12000
  },
  mesh: {
    targetCellSizeMm: 12,
    boundaryLayerCount: 5
  },
  solver: {
    turbulenceModel: "kOmegaSST",
    steadyState: true
  }
};

export const defaultNeutronConfig: NeutronAnalysisConfig = {
  materials: [
    {
      name: "Rotor alloy placeholder",
      isotope: "Fe56",
      atomFraction: 1,
      densityGPerCm3: 7.87
    }
  ],
  source: {
    type: "point",
    energyEV: 2_000_000,
    particles: 10000
  },
  tallies: ["flux", "heating"],
  geometrySimplification: "bounding_cylinders"
};

export function getAnalysisPlugin(pluginId: string): AnalysisPlugin | undefined {
  return analysisPlugins.find((plugin) => plugin.id === pluginId);
}

export function getDefaultAnalysisConfig(domain: AnalysisDomain): AnalysisConfig {
  if (domain === "fea") {
    return structuredClone(defaultFeaConfig);
  }

  if (domain === "cfd") {
    return structuredClone(defaultCfdConfig);
  }

  return structuredClone(defaultNeutronConfig);
}

export function createAnalysisRequest(
  plugin: AnalysisPlugin,
  geometry: GeometryManifest,
  options: {
    id?: string;
    hardware?: Partial<SolverHardwareProfile>;
    solverExecutable?: string;
    config?: Partial<AnalysisConfig>;
  } = {}
): AnalysisRequest {
  const hardware: SolverHardwareProfile = {
    ...defaultAnalysisHardwareProfile,
    mode: plugin.defaultHardwareMode,
    ...options.hardware
  };

  return {
    id: options.id ?? makeAnalysisId(plugin.domain),
    pluginId: plugin.id,
    domain: plugin.domain,
    projectName: geometry.projectName,
    geometry,
    hardware,
    solverExecutable: options.solverExecutable,
    config: mergeConfig(getDefaultAnalysisConfig(plugin.domain), options.config),
    createdAt: new Date().toISOString()
  };
}

export function makeAnalysisId(domain: AnalysisDomain): string {
  return `${domain}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function mergeConfig<T extends AnalysisConfig>(base: T, override?: Partial<AnalysisConfig>): T {
  if (!override) {
    return structuredClone(base);
  }

  return deepMerge(structuredClone(base), override) as T;
}

function deepMerge(target: unknown, source: unknown): unknown {
  if (!isRecord(target) || !isRecord(source)) {
    return source ?? target;
  }

  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    target[key] = isRecord(current) && isRecord(value) ? deepMerge(current, value) : value;
  }

  return target;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function navigatorHardwareConcurrency(): number {
  return typeof navigator === "undefined" ? 4 : navigator.hardwareConcurrency || 4;
}
