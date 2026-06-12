export const defaultRotorRequest = {
    project_name: "HEERO_Test_Rotor",
    machine_type: "axial_compressor",
    units: {
        length: "mm",
        angle: "deg"
    },
    solidworks: {
        visible: true,
        save_native: true,
        export_parasolid: true,
        output_directory: "C:/HEERO_TurboForge/output"
    },
    rotor: {
        stage_index: 1,
        blade_count: 54,
        hub_radius_mm: 420,
        tip_radius_mm: 620,
        disk_thickness_mm: 90,
        shaft_bore_radius_mm: 120,
        blade: {
            root_chord_mm: 85,
            tip_chord_mm: 62,
            root_thickness_mm: 10,
            tip_thickness_mm: 4,
            root_stagger_deg: 35,
            tip_stagger_deg: 63,
            sweep_mm: 0,
            lean_deg: 0,
            root_fillet_mm: 5,
            tip_clearance_mm: 3
        }
    },
    blade_attachment: {
        dovetail_depth_mm: 28,
        dovetail_neck_width_mm: 18,
        dovetail_base_width_mm: 34,
        socket_clearance_mm: 1.5
    }
};
