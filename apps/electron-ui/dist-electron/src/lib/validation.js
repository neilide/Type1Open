import { getAnalysisPlugin } from "./analysis.js";
const projectNamePattern = /^[A-Za-z0-9_.-]+$/;
function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}
function requirePositive(errors, label, value) {
    if (!isNumber(value) || value <= 0) {
        errors.push(`${label} must be a positive number.`);
    }
}
function requireNonNegative(errors, label, value) {
    if (!isNumber(value) || value < 0) {
        errors.push(`${label} must be zero or greater.`);
    }
}
function requireIntegerAtLeast(errors, label, value, minimum) {
    if (!Number.isInteger(value) || value < minimum) {
        errors.push(`${label} must be an integer greater than or equal to ${minimum}.`);
    }
}
export function calculateDerivedParameters(request) {
    const { rotor } = request;
    const meanChord = (rotor.blade.root_chord_mm + rotor.blade.tip_chord_mm) / 2;
    const meanRadius = (rotor.tip_radius_mm + rotor.hub_radius_mm) / 2;
    const bladePitch = (2 * Math.PI * meanRadius) / rotor.blade_count;
    return {
        blade_height_mm: rotor.tip_radius_mm - rotor.hub_radius_mm,
        mean_radius_mm: meanRadius,
        annulus_area_mm2: Math.PI * (rotor.tip_radius_mm ** 2 - rotor.hub_radius_mm ** 2),
        blade_pitch_at_mean_radius_mm: bladePitch,
        mean_chord_mm: meanChord,
        solidity_estimate: meanChord / bladePitch,
        twist_deg: rotor.blade.tip_stagger_deg - rotor.blade.root_stagger_deg
    };
}
export function validateRotorRequest(request) {
    const errors = [];
    const warnings = [];
    if (!request || typeof request !== "object") {
        return {
            valid: false,
            errors: ["Build request must be an object."],
            warnings
        };
    }
    if (!request.project_name || !projectNamePattern.test(request.project_name)) {
        errors.push("Project name is required and may only contain letters, numbers, underscores, hyphens, and periods.");
    }
    if (request.machine_type !== "axial_compressor") {
        errors.push("V1 only supports machine_type axial_compressor.");
    }
    if (request.units?.length !== "mm" || request.units?.angle !== "deg") {
        errors.push("Units must be millimeters and degrees.");
    }
    if (!request.solidworks?.output_directory) {
        errors.push("SolidWorks output_directory is required.");
    }
    const rotor = request.rotor;
    const blade = rotor?.blade;
    const attachment = request.blade_attachment;
    requireIntegerAtLeast(errors, "Stage index", rotor?.stage_index, 1);
    requireIntegerAtLeast(errors, "Blade count", rotor?.blade_count, 3);
    requirePositive(errors, "Hub radius", rotor?.hub_radius_mm);
    requirePositive(errors, "Tip radius", rotor?.tip_radius_mm);
    requirePositive(errors, "Disk thickness", rotor?.disk_thickness_mm);
    requireNonNegative(errors, "Shaft bore radius", rotor?.shaft_bore_radius_mm);
    requirePositive(errors, "Root chord", blade?.root_chord_mm);
    requirePositive(errors, "Tip chord", blade?.tip_chord_mm);
    requirePositive(errors, "Root thickness", blade?.root_thickness_mm);
    requirePositive(errors, "Tip thickness", blade?.tip_thickness_mm);
    requireNonNegative(errors, "Root fillet", blade?.root_fillet_mm);
    requireNonNegative(errors, "Tip clearance", blade?.tip_clearance_mm);
    requirePositive(errors, "Dovetail depth", attachment?.dovetail_depth_mm);
    requirePositive(errors, "Dovetail neck width", attachment?.dovetail_neck_width_mm);
    requirePositive(errors, "Dovetail base width", attachment?.dovetail_base_width_mm);
    requireNonNegative(errors, "Socket clearance", attachment?.socket_clearance_mm);
    if (isNumber(rotor?.tip_radius_mm) && isNumber(rotor?.hub_radius_mm) && rotor.tip_radius_mm <= rotor.hub_radius_mm) {
        errors.push("Tip radius must be greater than hub radius.");
    }
    if (isNumber(rotor?.shaft_bore_radius_mm) &&
        isNumber(rotor?.hub_radius_mm) &&
        rotor.shaft_bore_radius_mm >= rotor.hub_radius_mm) {
        errors.push("Shaft bore radius must be smaller than hub radius.");
    }
    if (isNumber(blade?.root_thickness_mm) &&
        isNumber(blade?.root_chord_mm) &&
        blade.root_thickness_mm >= blade.root_chord_mm) {
        errors.push("Root thickness must be less than root chord.");
    }
    if (isNumber(blade?.tip_thickness_mm) &&
        isNumber(blade?.tip_chord_mm) &&
        blade.tip_thickness_mm >= blade.tip_chord_mm) {
        errors.push("Tip thickness must be less than tip chord.");
    }
    if (isNumber(attachment?.dovetail_base_width_mm) &&
        isNumber(attachment?.dovetail_neck_width_mm) &&
        attachment.dovetail_base_width_mm <= attachment.dovetail_neck_width_mm) {
        errors.push("Dovetail base width must be greater than dovetail neck width.");
    }
    if (isNumber(blade?.root_stagger_deg) && Math.abs(blade.root_stagger_deg) > 90) {
        errors.push("Root stagger must be between -90 and 90 degrees.");
    }
    if (isNumber(blade?.tip_stagger_deg) && Math.abs(blade.tip_stagger_deg) > 90) {
        errors.push("Tip stagger must be between -90 and 90 degrees.");
    }
    if (isNumber(blade?.lean_deg) && Math.abs(blade.lean_deg) > 45) {
        errors.push("Lean must be between -45 and 45 degrees for V1.");
    }
    if (errors.length > 0) {
        return {
            valid: false,
            errors,
            warnings
        };
    }
    const derived = calculateDerivedParameters(request);
    const hubSocketPitch = (2 * Math.PI * rotor.hub_radius_mm) / rotor.blade_count;
    const socketOpening = attachment.dovetail_base_width_mm + attachment.socket_clearance_mm;
    if (socketOpening > hubSocketPitch * 0.85) {
        warnings.push("Dovetail socket opening consumes most of the hub pitch; lands between sockets may be too thin to print cleanly.");
    }
    if (derived.solidity_estimate < 0.7) {
        warnings.push(`Solidity estimate is ${derived.solidity_estimate.toFixed(2)}. Blades may be sparse.`);
    }
    else if (derived.solidity_estimate > 2.0) {
        warnings.push(`Solidity estimate is ${derived.solidity_estimate.toFixed(2)}. Blades may be overcrowded.`);
    }
    else {
        warnings.push(`Solidity estimate is ${derived.solidity_estimate.toFixed(2)}. Looks reasonable for first-pass geometry.`);
    }
    if (Math.abs(derived.twist_deg) > 70) {
        warnings.push(`Twist magnitude is ${Math.abs(derived.twist_deg).toFixed(1)} degrees. First-pass loft may be aggressive.`);
    }
    return {
        valid: true,
        errors,
        warnings,
        derived
    };
}
export function validateAnalysisRequest(request) {
    const errors = [];
    const warnings = [];
    if (!request || typeof request !== "object") {
        return {
            valid: false,
            errors: ["Analysis request must be an object."],
            warnings
        };
    }
    const plugin = getAnalysisPlugin(request.pluginId);
    if (!plugin) {
        errors.push(`Unknown analysis plugin: ${request.pluginId}.`);
    }
    else if (plugin.domain !== request.domain) {
        errors.push(`Plugin ${plugin.id} is for ${plugin.domain}, but request domain is ${request.domain}.`);
    }
    if (!request.id) {
        errors.push("Analysis request id is required.");
    }
    if (!request.projectName || !projectNamePattern.test(request.projectName)) {
        errors.push("Analysis project name is required and may only contain letters, numbers, underscores, hyphens, and periods.");
    }
    if (!request.geometry?.projectName) {
        errors.push("Geometry manifest projectName is required.");
    }
    if (!request.geometry?.parasolid && !request.geometry?.nativePart) {
        errors.push("Analysis requires a geometry manifest with a Parasolid or native SolidWorks part path.");
    }
    if (request.geometry?.parasolid && !request.geometry.parasolid.toLowerCase().endsWith(".x_t")) {
        warnings.push("Geometry manifest Parasolid path does not end with .x_t.");
    }
    if (!request.hardware) {
        errors.push("Solver hardware profile is required.");
    }
    else {
        if (plugin && !plugin.supportedHardwareModes.includes(request.hardware.mode)) {
            errors.push(`${plugin.name} does not support hardware mode ${request.hardware.mode}.`);
        }
        requireIntegerAtLeast(errors, "CPU threads", request.hardware.cpuThreads, 1);
        requireIntegerAtLeast(errors, "MPI ranks", request.hardware.mpiRanks, 1);
        if (request.hardware.memoryLimitGb !== undefined) {
            requirePositive(errors, "Memory limit", request.hardware.memoryLimitGb);
        }
        if (request.hardware.gpuDevice !== undefined) {
            requireIntegerAtLeast(errors, "GPU device", request.hardware.gpuDevice, 0);
        }
    }
    validateAnalysisConfig(request, errors);
    if (request.domain === "neutron") {
        warnings.push("Neutron transport scaffolds require independent validation before engineering or safety use.");
    }
    if (request.hardware?.mode.startsWith("gpu_")) {
        warnings.push("GPU usage is solver-dependent; TurboForge records the preference but the external solver must support it.");
    }
    return {
        valid: errors.length === 0,
        errors,
        warnings
    };
}
function validateAnalysisConfig(request, errors) {
    const config = request.config;
    if (!config || typeof config !== "object") {
        errors.push("Analysis config is required.");
        return;
    }
    if (request.domain === "fea") {
        if (!("material" in config) || !("mesh" in config) || !("loads" in config)) {
            errors.push("FEA config requires material, mesh, and loads.");
            return;
        }
        const fea = config;
        requirePositive(errors, "FEA Young modulus", fea.material?.youngModulusGpa);
        requirePositive(errors, "FEA material density", fea.material?.densityKgM3);
        requirePositive(errors, "FEA mesh element size", fea.mesh?.elementSizeMm);
        requireNonNegative(errors, "FEA rotational speed", fea.loads?.rotationalSpeedRpm);
        return;
    }
    if (request.domain === "cfd") {
        if (!("fluid" in config) || !("mesh" in config) || !("boundaries" in config)) {
            errors.push("CFD config requires fluid, mesh, and boundaries.");
            return;
        }
        const cfd = config;
        requirePositive(errors, "CFD fluid density", cfd.fluid?.densityKgM3);
        requirePositive(errors, "CFD dynamic viscosity", cfd.fluid?.dynamicViscosityPaS);
        requirePositive(errors, "CFD target cell size", cfd.mesh?.targetCellSizeMm);
        requireIntegerAtLeast(errors, "CFD boundary layer count", cfd.mesh?.boundaryLayerCount, 0);
        return;
    }
    if (!("materials" in config) || !("source" in config)) {
        errors.push("Neutron config requires materials and source.");
        return;
    }
    const neutron = config;
    if (!Array.isArray(neutron.materials) || neutron.materials.length === 0) {
        errors.push("Neutron config requires at least one material.");
    }
    requirePositive(errors, "Neutron source energy", neutron.source?.energyEV);
    requireIntegerAtLeast(errors, "Neutron source particles", neutron.source?.particles, 1);
}
