export type MachineType = "axial_compressor";

export interface UnitSettings {
  length: "mm";
  angle: "deg";
}

export interface SolidWorksSettings {
  visible: boolean;
  save_native: boolean;
  export_parasolid: boolean;
  output_directory: string;
}

export interface BladeParameters {
  root_chord_mm: number;
  tip_chord_mm: number;
  root_thickness_mm: number;
  tip_thickness_mm: number;
  root_stagger_deg: number;
  tip_stagger_deg: number;
  sweep_mm: number;
  lean_deg: number;
  root_fillet_mm: number;
  tip_clearance_mm: number;
}

export interface RotorParameters {
  stage_index: number;
  blade_count: number;
  hub_radius_mm: number;
  tip_radius_mm: number;
  disk_thickness_mm: number;
  shaft_bore_radius_mm: number;
  blade: BladeParameters;
}

export interface BladeAttachmentParameters {
  dovetail_depth_mm: number;
  dovetail_neck_width_mm: number;
  dovetail_base_width_mm: number;
  socket_clearance_mm: number;
}

export interface RotorBuildRequest {
  project_name: string;
  machine_type: MachineType;
  units: UnitSettings;
  solidworks: SolidWorksSettings;
  rotor: RotorParameters;
  blade_attachment: BladeAttachmentParameters;
}

export interface DerivedRotorParameters {
  blade_height_mm: number;
  mean_radius_mm: number;
  annulus_area_mm2: number;
  blade_pitch_at_mean_radius_mm: number;
  mean_chord_mm: number;
  solidity_estimate: number;
  twist_deg: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  derived?: DerivedRotorParameters;
}

export interface BuildResult {
  success: boolean;
  native_part?: string;
  rotor_part?: string;
  blade_part?: string;
  assembly?: string;
  parasolid?: string;
  stl?: string;
  design_justification?: string;
  cad_learning_notes?: string;
  warnings: string[];
  errors: string[];
}

export type AnalysisDomain = "fea" | "cfd" | "neutron";

export type AnalysisHardwareMode = "cpu_serial" | "cpu_threaded" | "mpi" | "gpu_cuda" | "gpu_hip_opencl" | "remote";

export type AnalysisStatus = "queued" | "running" | "succeeded" | "failed" | "cancelled";

export interface SolverHardwareProfile {
  mode: AnalysisHardwareMode;
  cpuThreads: number;
  mpiRanks: number;
  gpuDevice?: number;
  memoryLimitGb?: number;
  remoteHost?: string;
}

export interface AnalysisPlugin {
  id: string;
  name: string;
  domain: AnalysisDomain;
  description: string;
  solverName: string;
  solverExecutable?: string;
  runnerScript: string;
  supportedInputs: string[];
  supportedHardwareModes: AnalysisHardwareMode[];
  defaultHardwareMode: AnalysisHardwareMode;
  status: "scaffold" | "external_solver";
}

export interface GeometryManifest {
  projectName: string;
  units: UnitSettings;
  nativePart?: string;
  parasolid?: string;
  sourceBuildResultPath?: string;
  generatedAt: string;
  derived?: DerivedRotorParameters;
}

export interface FeaAnalysisConfig {
  material: {
    name: string;
    youngModulusGpa: number;
    poissonRatio: number;
    densityKgM3: number;
  };
  constraints: {
    fixedFacesHint: string;
  };
  loads: {
    rotationalSpeedRpm: number;
    pressureLoadPa: number;
  };
  mesh: {
    elementSizeMm: number;
    order: "linear" | "quadratic";
  };
}

export interface CfdAnalysisConfig {
  fluid: {
    name: string;
    densityKgM3: number;
    dynamicViscosityPaS: number;
  };
  boundaries: {
    inletTotalPressurePa: number;
    outletStaticPressurePa: number;
    rotationalSpeedRpm: number;
  };
  mesh: {
    targetCellSizeMm: number;
    boundaryLayerCount: number;
  };
  solver: {
    turbulenceModel: "laminar" | "kOmegaSST";
    steadyState: boolean;
  };
}

export interface NeutronAnalysisConfig {
  materials: Array<{
    name: string;
    isotope: string;
    atomFraction: number;
    densityGPerCm3: number;
  }>;
  source: {
    type: "point" | "volume";
    energyEV: number;
    particles: number;
  };
  tallies: string[];
  geometrySimplification: "bounding_cylinders" | "cad_surfaces";
}

export type AnalysisConfig = FeaAnalysisConfig | CfdAnalysisConfig | NeutronAnalysisConfig;

export interface AnalysisRequest {
  id: string;
  pluginId: string;
  domain: AnalysisDomain;
  projectName: string;
  geometry: GeometryManifest;
  hardware: SolverHardwareProfile;
  solverExecutable?: string;
  config: AnalysisConfig;
  createdAt: string;
}

export interface AnalysisArtifact {
  label: string;
  path: string;
  type: "input" | "mesh" | "case" | "result" | "log" | "summary";
}

export interface AnalysisResult {
  jobId: string;
  pluginId: string;
  domain: AnalysisDomain;
  success: boolean;
  status: AnalysisStatus;
  warnings: string[];
  errors: string[];
  logs: {
    stdout?: string;
    stderr?: string;
  };
  artifacts: AnalysisArtifact[];
  metrics: Record<string, number | string | boolean>;
  startedAt: string;
  finishedAt?: string;
}

export interface AnalysisJob {
  id: string;
  pluginId: string;
  domain: AnalysisDomain;
  status: AnalysisStatus;
  jobDirectory: string;
  requestPath: string;
  resultPath: string;
  stdoutPath: string;
  stderrPath: string;
  createdAt: string;
  updatedAt: string;
  result?: AnalysisResult;
}

export type AiAction =
  | "create_project"
  | "update_machine_parameters"
  | "update_stage_parameters"
  | "generate_model"
  | "export_model"
  | "summarize_current_design";

export interface AiActionEnvelope {
  action: AiAction;
  parameters?: Partial<RotorBuildRequest>;
  message?: string;
}

export type ChatRole = "user" | "agent" | "system";

export interface ChatImageAttachment {
  id: string;
  name: string;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  sizeBytes: number;
  dataUrl: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  attachments?: ChatImageAttachment[];
}

export interface AgentChat {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  designContext?: AgentDesignContext;
}

export interface FileTreeNode {
  name: string;
  path: string;
  relativePath: string;
  type: "file" | "directory";
  sizeBytes?: number;
  children?: FileTreeNode[];
}

export interface ProjectWorkspace {
  rootPath: string;
  outputDirectory: string;
  tree: FileTreeNode[];
  updatedAt: string;
}

export type DesignTargetId =
  | "pressure_vessel"
  | "boiler"
  | "heat_exchanger"
  | "nuclear_reactor_core"
  | "compressor"
  | "turbine"
  | "pump"
  | "motor"
  | "switchgear"
  | "piping_and_instrumentation_diagram"
  | "balance_of_plant"
  | "oem_component_identification"
  | "reactor_tower"
  | "distillation_column"
  | "vacuum_ejectors"
  | "custom";

export type AgentWorkflowMode = "specification" | "calculation" | "model";

export interface AgentDesignContext {
  designTarget: DesignTargetId;
  customDesignTarget?: string;
  workflowMode: AgentWorkflowMode;
}

export interface WorkspaceFilePreview {
  path: string;
  relativePath: string;
  name: string;
  sizeBytes: number;
  kind: "markdown" | "text" | "binary" | "too_large" | "missing";
  content?: string;
  message?: string;
}
