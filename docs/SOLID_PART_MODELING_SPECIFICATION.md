# SOLIDWORKS Solid-Part Modeling UI, Navigation, and Feature Specification

**Document type:** Product-parity and implementation specification  
**Target platform:** TurboForge AI-native engineering environment  
**Reference behavior:** SOLIDWORKS Design 2026 desktop part-modeling conventions  
**Companion document:** SOLIDWORKS 2D and 3D Sketch UI, Navigation, and Function Specification  
**Scope:** Parametric solid-part creation, editing, navigation, reference geometry, sketch-driven features, face-based workflows, multibody modeling, body management, direct editing, diagnostics, and part-level reuse.

---

## 1. Purpose

This specification defines the user-interface behavior and modeling functions required to reproduce the practical solid-part modeling experience of SOLIDWORKS in TurboForge.

The system shall support the complete workflow from an empty part through finished single-body or multibody geometry, including:

- selecting a document template and units;
- creating base features from sketches;
- using planar faces of existing solids as sketch planes;
- creating reference planes from sketches, faces, edges, vertices, axes, and points;
- creating additive and subtractive features;
- using sketches as profiles, paths, guide curves, axes, boundaries, split tools, and reference geometry;
- using faces, edges, vertices, bodies, axes, planes, coordinate systems, and origins as selectable feature inputs;
- editing feature definitions, sketches, references, dimensions, and feature order;
- handling parent-child dependencies;
- managing solid bodies and surface bodies;
- performing boolean, split, move, copy, delete, keep, shell, draft, rib, wrap, deform, flex, and direct-edit operations;
- applying patterns, mirrors, fillets, chamfers, holes, and cosmetic geometry;
- working with imported and hybrid BREP geometry;
- navigating the FeatureManager design tree, rollback bar, freeze bar, breadcrumbs, selection tools, and view controls;
- diagnosing rebuild errors, missing references, invalid geometry, zero-thickness conditions, and feature failures;
- configuring and reusing parts;
- preserving a deterministic, auditable modeling history.

The objective is functional and mental-model parity. TurboForge may use original visual styling and icons, but a trained SOLIDWORKS user should recognize the workflows immediately.

---

# 2. Part Document Object Model

## 2.1 Part document

A part document shall contain:

- document metadata;
- document units and precision;
- origin;
- default Front, Top, and Right planes;
- feature history;
- solid bodies;
- surface bodies;
- mesh bodies and hybrid BREP bodies where supported;
- sketches;
- curves;
- reference planes;
- axes;
- points;
- coordinate systems;
- material assignments;
- appearance assignments;
- configurations;
- equations and global variables;
- custom properties;
- design tables or equivalent tabular configuration controls;
- sensors;
- comments and revision history;
- external references;
- display states;
- mass properties;
- feature and body folders.

## 2.2 Feature object

Every feature shall store:

- persistent feature ID;
- feature type;
- user-visible name;
- creation order;
- parent references;
- child dependents;
- absorbed sketches or subfeatures;
- feature parameters;
- selected profiles, paths, guide curves, faces, edges, bodies, and reference geometry;
- direction vectors and end conditions;
- merge or body-creation behavior;
- selected contours;
- scope or affected bodies;
- suppression state by configuration;
- error/warning state;
- appearance overrides;
- rebuild timestamp and result;
- creator, revision, and audit metadata.

## 2.3 Body object

A body shall be one of:

- solid body;
- surface body;
- mesh BREP body;
- hybrid BREP body;
- graphics-only body, if supported for visualization.

Each body shall store:

- body ID;
- name;
- owning part;
- body type;
- topology;
- source features;
- material;
- mass properties;
- appearance;
- visibility;
- suppression or delete/keep state;
- cut-list or grouping metadata where applicable;
- save-body linkage;
- derived-part linkage;
- configuration membership.

## 2.4 Topological entities

The selection system shall treat the following as persistent selectable entities:

- body;
- face;
- edge;
- vertex;
- loop;
- shell;
- feature;
- sketch;
- sketch contour;
- plane;
- axis;
- point;
- coordinate system;
- curve;
- origin.

The platform shall maintain stable references where possible and report when topology changes invalidate a reference.

---

# 3. Part Modeling User Interface

## 3.1 CommandManager

The part environment shall provide context tabs including:

- Features;
- Sketch;
- Surfaces;
- Direct Editing;
- Evaluate;
- DimXpert or manufacturing-definition tools where supported;
- Sheet Metal where enabled;
- Weldments where enabled;
- Mold Tools where enabled;
- Mesh tools where enabled.

The Features tab shall expose the most common commands prominently and less-common commands through flyouts or customization.

Typical primary commands:

- Extruded Boss/Base;
- Revolved Boss/Base;
- Swept Boss/Base;
- Lofted Boss/Base;
- Boundary Boss/Base;
- Extruded Cut;
- Revolved Cut;
- Swept Cut;
- Lofted Cut;
- Boundary Cut;
- Hole Wizard;
- Fillet;
- Chamfer;
- Rib;
- Shell;
- Draft;
- Mirror;
- Linear Pattern;
- Circular Pattern;
- Reference Geometry;
- Curves;
- Wrap;
- Dome;
- Freeform;
- Deform;
- Flex;
- Combine;
- Split;
- Move/Copy Bodies.

## 3.2 FeatureManager design tree

The FeatureManager tree shall display the part as an ordered feature history.

Typical items:

- History folder;
- Sensors folder;
- Annotations folder;
- Design Binder or document attachments;
- Lights, cameras, and scene;
- Equations folder;
- material item;
- Front Plane;
- Top Plane;
- Right Plane;
- Origin;
- Solid Bodies folder;
- Surface Bodies folder;
- Cut List folder where applicable;
- reference geometry;
- sketches;
- features;
- imported features;
- mates or body constraints for Move/Copy Bodies;
- rollback bar;
- freeze bar where enabled.

Tree behavior shall include:

- expand/collapse;
- drag to reorder when dependencies permit;
- rename;
- folder creation;
- Favorites folder;
- context menus;
- feature-state icons;
- absorbed sketch display;
- parent-child navigation;
- search/filter;
- dynamic highlighting of corresponding graphics geometry;
- feature comments;
- display of rebuild warnings and errors.

SOLIDWORKS uses the FeatureManager tree to show how a model was constructed and provides a rollback bar for temporarily moving the model to an earlier state. TurboForge shall preserve that history-first mental model.

## 3.3 PropertyManager

Every feature command shall use a PropertyManager-style panel with:

- selection boxes;
- direction controls;
- numeric inputs;
- end conditions;
- feature options;
- body scope;
- merge/result options;
- thin-feature options where relevant;
- draft controls where relevant;
- contour selection;
- preview quality;
- accept;
- cancel;
- help;
- pin/keep-open where useful.

## 3.4 Graphics area

The graphics area shall provide:

- shaded, wireframe, hidden-line, and edge-display modes;
- dynamic feature preview;
- selection highlighting;
- manipulator arrows;
- direction arrows;
- drag handles;
- dimensions;
- section previews;
- selected contour regions;
- temporary axes;
- origins and planes;
- body transparency;
- face, edge, and vertex preselection;
- breadcrumbs;
- context toolbars.

## 3.5 Confirmation corner

While a feature, sketch, or reference-geometry command is active, the confirmation corner shall provide:

- green accept;
- red cancel;
- sketch exit where applicable;
- feature-specific completion state.

## 3.6 Heads-up View toolbar

The part environment shall include:

- Zoom to Fit;
- Zoom to Area;
- Previous View;
- Section View;
- Dynamic Section where supported;
- View Orientation;
- Display Style;
- Hide/Show Items;
- Edit Appearance;
- Apply Scene;
- perspective and camera controls;
- view settings including shadows, ambient occlusion, and real-view options where available.

---

# 4. Starting a New Solid Part

## 4.1 New part workflow

The user shall be able to create a part through:

1. File > New;
2. template selection;
3. Part document selection;
4. unit and drafting-standard inheritance from the template;
5. creation of an empty part with default planes and origin.

## 4.2 Template controls

Part templates shall store:

- unit system;
- decimal precision;
- dimension standard;
- material defaults;
- custom properties;
- image quality;
- display settings;
- sketch settings;
- feature settings;
- document colors;
- drafting standard;
- equations or template geometry where appropriate.

## 4.3 First-feature guidance

In an empty part, selecting:

- Extruded Boss/Base;
- Revolved Boss/Base;
- Swept Boss/Base;
- Lofted Boss/Base;
- Boundary Boss/Base;
- an ordinary sketch entity;

shall prompt the user for the necessary plane or sketches if valid inputs are not already selected.

---

# 5. Planes, Faces, and Sketch Supports

## 5.1 Default planes

Every part shall begin with:

- Front Plane;
- Top Plane;
- Right Plane;
- Origin.

Default planes are selectable for:

- 2D sketches;
- feature direction references;
- mirror planes;
- pattern directions where valid;
- draft neutral planes;
- section views;
- reference-plane construction;
- symmetry constraints;
- measurement.

## 5.2 User-created reference planes

The Reference Geometry > Plane command shall create datum planes from selected geometry and geometric constraints.

The system shall infer the most likely plane definition from selected references, while allowing the user to override relation types.

A plane must be fully defined before acceptance.

### 5.2.1 Supported plane definitions

The implementation shall support, at minimum:

- offset from an existing plane or planar face;
- parallel through a point or vertex;
- parallel at a specified distance;
- parallel to screen through selected point;
- normal to view;
- at angle about a line, axis, or edge;
- perpendicular to a curve at a point;
- tangent to a cylindrical, conical, spherical, or suitable curved face;
- tangent to face and parallel/perpendicular to another reference;
- through three non-collinear points or vertices;
- through a line and point;
- through two intersecting lines;
- through two coplanar edges;
- coincident with a planar face;
- midplane between two parallel planes or planar faces;
- equidistant/bisecting plane between valid references;
- normal to curve at an endpoint or reference point.

### 5.2.2 Plane PropertyManager

The Plane PropertyManager shall include:

- First Reference;
- Second Reference;
- Third Reference;
- inferred relation for each reference;
- alternative relation choices;
- offset distance;
- reverse/flip offset;
- number of equally spaced planes where supported;
- angle;
- flip normal;
- message/status area;
- preview;
- accept/cancel.

### 5.2.3 Plane display

Planes shall:

- appear in the tree;
- be renamed;
- be shown/hidden individually;
- be shown/hidden globally;
- highlight on hover;
- support Normal To;
- support sketch creation;
- support downstream references;
- display normal direction when relevant.

## 5.3 Planar faces of solid parts as sketch planes

A planar face of an existing solid is a valid 2D sketch support.

### 5.3.1 Standard face-sketch workflow

1. User selects a planar face.
2. User invokes Sketch or a sketch entity command.
3. The system creates a sketch supported by that face.
4. The view optionally rotates Normal To.
5. The face boundary and edges are available for inferencing or Convert Entities.
6. The sketch remains associated with the face unless its support is changed.

### 5.3.2 Planar face selection behavior

On hover:

- the face prehighlights;
- a face-selection cursor or tooltip identifies the face;
- selection breadcrumbs may expose body > feature > face;
- the context toolbar may offer Sketch, Normal To, Appearance, Hide, Measure, and feature commands.

On selection:

- the face remains highlighted;
- the system distinguishes face selection from feature or body selection;
- context commands must use the selected face as input where valid.

### 5.3.3 Valid uses of planar faces

A planar face may be used as:

- sketch support;
- extrude From reference;
- Up To Surface termination;
- Offset From Surface termination;
- draft neutral plane where valid;
- mirror plane if planar;
- reference-plane source;
- Move Face selection;
- Delete Face selection;
- Replace Face target/source;
- Split Line projection target;
- wrap target in supported modes;
- measurement reference;
- mating/reference geometry;
- surface-extrude source where supported.

### 5.3.4 Face-supported sketch dependency

A sketch created on a face depends on the feature/body that creates that face.

If the supporting face disappears or changes identity:

- the sketch becomes dangling or reports missing support;
- downstream features may fail;
- the user shall be offered Replace Reference or Edit Sketch Plane;
- the system shall not silently attach the sketch to an unrelated face.

## 5.4 Nonplanar faces

A nonplanar face is not a valid ordinary 2D sketch plane.

The UI shall offer valid alternatives such as:

- create a tangent reference plane;
- create a 3D sketch;
- create Spline on Surface;
- use Offset on Surface;
- use Wrap;
- use Split Line;
- use Project Curve;
- use Intersection Curve;
- use Face Curves;
- use a planar sketch and project it onto the face.

## 5.5 Surface-body faces as sketch planes

A planar face belonging to a surface body shall be usable as a sketch plane just like a planar face on a solid body.

A nonplanar surface face shall follow the same restrictions and projection alternatives as a nonplanar solid face.

## 5.6 Sketches used to create planes

Sketch geometry may serve as plane references.

Examples:

- sketch line plus point;
- sketch line plus plane;
- two intersecting sketch lines;
- three sketch points;
- curve endpoint with perpendicular plane;
- centerline used as angular-plane axis;
- sketch segment defining direction;
- construction geometry defining datum layout.

The system shall clearly show that the plane depends on the sketch and shall include it in Parent/Child information.

---

# 6. Selection Model for Solid Parts

## 6.1 Selectable object hierarchy

A click may correspond to:

- vertex;
- edge;
- face;
- feature;
- body;
- part document.

The UI shall prioritize the visible geometric entity under the pointer but allow movement up or across the hierarchy through:

- selection breadcrumbs;
- Select Other;
- right-click context;
- selection filters;
- FeatureManager selection;
- Tab/Shift+Tab hide/show selection behavior where supported.

## 6.2 Preselection

Hovering shall:

- prehighlight the candidate;
- display tooltip with entity or feature name;
- show temporary axis for cylindrical/conical geometry if enabled;
- expose reference geometry by shortcut where configured;
- maintain interactive frame rate.

## 6.3 Selecting through obscured geometry

Support:

- Select Other;
- selection cycling;
- transparent-body selection;
- wireframe/hidden-line modes;
- section view;
- hide selected body/face;
- isolate;
- selection magnifier;
- tree selection.

## 6.4 Selection filters

Support filters for:

- faces;
- edges;
- vertices;
- bodies;
- solid bodies;
- surface bodies;
- features;
- planes;
- axes;
- points;
- sketches;
- curves;
- dimensions;
- annotations.

An obvious indicator shall show when filters are active.

## 6.5 Box selection

In parts:

- left-to-right window selects fully enclosed visible entities;
- right-to-left crossing selects enclosed or crossed eligible entities;
- filter settings control entity types;
- body selection shall be available.

## 6.6 Select tangency, loop, and chain

Context commands shall include:

- Select Tangency;
- Select Loop;
- Select Partial Loop;
- Select Chain;
- Select Connected Faces;
- Select Internal Faces;
- Select All;
- Invert Selection;
- Grow Selection where supported.

## 6.7 Temporary axes and planes

The system shall support temporary reference display:

- hover a cylindrical face to expose its temporary axis if enabled;
- press the configured shortcut to show primary planes around a selected component/body context;
- show/hide temporary axes globally;
- select temporary axes for revolves, circular patterns, dimensions, and reference geometry.

SOLIDWORKS 2026 help explicitly supports displaying temporary axes on hover over cylindrical faces and showing primary/reference geometry through display commands. TurboForge shall implement equivalent behavior.

---

# 7. Sketch-to-Feature Relationship

## 7.1 Feature profile sketches

A sketch may serve as the profile for:

- Extruded Boss/Base;
- Extruded Cut;
- Revolved Boss/Base;
- Revolved Cut;
- Swept Boss/Base;
- Swept Cut;
- Lofted Boss/Base;
- Lofted Cut;
- Boundary Boss/Base;
- Boundary Cut;
- Rib;
- Hole Wizard positions;
- Wrap;
- Dome constraints where supported;
- surface features;
- sheet-metal features;
- split-line projection;
- mold features.

## 7.2 Path sketches

A 2D or 3D sketch may serve as a path for:

- sweep;
- swept cut;
- path-driven pattern;
- curve-driven pattern;
- reference curve creation;
- routing or weldment features.

## 7.3 Guide curves

Sketches may serve as guide curves for:

- loft;
- boundary boss/base;
- boundary cut;
- boundary surface;
- lofted surface;
- advanced sweeps.

Guide curves shall satisfy required profile intersections, typically through Pierce or coincident relationships.

## 7.4 Axis and direction sketches

A sketch centerline or line may serve as:

- revolve axis;
- pattern direction;
- mirror line for sketch operations;
- draft direction reference;
- plane angle axis;
- rib direction;
- split reference;
- measurement vector.

## 7.5 Sketches as split tools

A planar sketch may be used to:

- split faces using Split Line;
- split solid bodies when converted to an appropriate surface or used through a supported split workflow;
- define trim boundaries;
- create projected curves.

## 7.6 Shared sketches

One sketch may drive multiple solid features.

Requirements:

- shared-sketch icon/state;
- multiple child features;
- stable selected-contour references;
- edit warning showing affected features;
- no forced duplication;
- clear visibility controls.

## 7.7 Absorbed sketches

A feature may absorb its profile sketch beneath it in the tree.

Users shall be able to:

- expand the feature;
- select the sketch;
- edit;
- show/hide;
- share it with another feature;
- inspect parent-child dependencies.

---

# 8. Extruded Boss/Base

## 8.1 Input

Valid inputs:

- closed 2D sketch;
- selected closed contours;
- sketch text contours;
- planar face or face region where supported;
- open sketch with Thin Feature enabled.

## 8.2 Entry workflows

The user may:

1. select a sketch and invoke Extruded Boss/Base;
2. select a planar face and invoke Extruded Boss/Base, then sketch;
3. invoke Extruded Boss/Base in an empty part and choose a plane;
4. select closed contours in an active sketch and invoke the feature;
5. use Instant3D or direct feature handles where supported.

## 8.3 PropertyManager

Required controls:

- Direction 1;
- Direction 2;
- end condition;
- depth;
- reverse direction;
- draft on/off;
- draft angle;
- draft outward;
- thin feature;
- thin direction;
- thickness;
- selected contours;
- From condition;
- merge result;
- feature scope;
- preview.

## 8.4 End conditions

Support:

- Blind;
- Through All;
- Through All Both;
- Up To Next;
- Up To Vertex;
- Up To Surface;
- Offset From Surface;
- Up To Body;
- Mid Plane;
- Through All in selected direction.

## 8.5 From conditions

Support:

- Sketch Plane;
- Surface/Face/Plane;
- Vertex;
- Offset;
- body or geometry reference where applicable.

## 8.6 Merge Result

When the extrusion intersects an existing body:

- Merge Result on: join with affected body/bodies where valid;
- Merge Result off: create separate solid body.

When no intersection exists:

- create new body;
- do not present merge as if a merge is possible.

## 8.7 Feature scope

In multibody parts, allow:

- all bodies;
- selected bodies;
- auto-select;
- explicit body scope.

---

# 9. Extruded Cut

## 9.1 Input and workflow

Extruded Cut shall accept:

- closed profiles;
- selected contours;
- open contours with thin-cut behavior where supported;
- sketches on planar faces;
- offset starting conditions.

## 9.2 End conditions

Support the applicable extrusion end conditions, including:

- Blind;
- Through All;
- Through All Both;
- Up To Next;
- Up To Vertex;
- Up To Surface;
- Offset From Surface;
- Up To Body;
- Mid Plane.

## 9.3 Flip side to cut

The user shall be able to cut:

- inside the selected contour;
- outside the selected contour;
- selected regions.

## 9.4 Body scope

The cut shall support explicit selection of affected bodies.

## 9.5 Common face-sketch cut workflow

1. Select planar face of a solid.
2. Start sketch.
3. Create or convert profile.
4. Exit sketch.
5. Invoke Extruded Cut.
6. Select end condition.
7. Preview affected bodies.
8. Accept.

This is a primary solid-modeling workflow and shall require minimal UI friction.

---

# 10. Revolved Boss/Base and Revolved Cut

## 10.1 Inputs

A revolve requires:

- planar profile sketch;
- axis of revolution, which may be:
  - sketch centerline;
  - sketch line;
  - model edge;
  - reference axis;
  - temporary axis;
  - suitable cylindrical face axis.

## 10.2 Controls

Support:

- one-direction angle;
- two-direction angles;
- midplane/symmetric revolve;
- reverse direction;
- selected contours;
- thin feature;
- merge result;
- body scope for cuts;
- axis selection.

## 10.3 Validation

The system shall diagnose:

- profile crossing the axis improperly;
- self-intersection;
- invalid open profile without Thin Feature;
- zero-thickness geometry;
- axis not coplanar where required;
- selected contour ambiguity.

---

# 11. Swept Boss/Base and Swept Cut

## 11.1 Required geometry

A sweep may require:

- profile;
- path;
- optional guide curves;
- optional direction vector;
- optional start/end tangency controls.

Profile and path may be 2D or 3D as allowed.

## 11.2 Profile placement

The UI shall support:

- profile at path start;
- profile on a plane normal to path;
- profile connected to path by Pierce or coincident relation;
- circular-profile sweeps without a separate profile sketch where supported.

## 11.3 Sweep options

Support:

- profile orientation:
  - Follow Path;
  - Keep Normal Constant;
  - Follow First Guide Curve;
  - Direction Vector;
- profile twist:
  - none;
  - minimum twist;
  - specify twist value;
  - specify twist along path;
- guide curves;
- merge tangent faces;
- align with end faces;
- thin feature;
- merge result;
- body scope for cuts.

## 11.4 Circular profile

Allow selection of a path and entry of a circular diameter without separately sketching the profile, where compatible.

## 11.5 Validation

Diagnose:

- profile/path nonintersection;
- path discontinuity;
- self-intersection;
- curvature too tight for profile;
- guide curve not intersecting profiles;
- twist singularities.

---

# 12. Lofted Boss/Base and Lofted Cut

## 12.1 Inputs

Loft features shall support:

- two or more profile sketches;
- planar faces;
- face edges or loops;
- points as terminal profiles where valid;
- guide curves;
- centerline parameter;
- start/end constraints.

## 12.2 Profile management

The PropertyManager shall:

- list profiles in order;
- permit drag reorder;
- permit adding/removing profiles;
- highlight selected profile;
- display connector points;
- allow connector repositioning;
- preview twist.

## 12.3 Start/end constraints

Support:

- None;
- Normal to Profile;
- Direction Vector;
- Tangency to Face;
- Curvature to Face;
- tangency length;
- draft angle where applicable.

## 12.4 Guide curves and centerline

The user shall be able to:

- add guide curves;
- validate intersections;
- set influence;
- use a centerline to control cross-section orientation.

## 12.5 Thin loft

Support thin-feature creation where geometrically valid.

## 12.6 Validation

Diagnose:

- incompatible profile order;
- guide curves not piercing profiles;
- self-intersection;
- excessive twist;
- invalid closed/open profile combination;
- zero-thickness result.

---

# 13. Boundary Boss/Base and Boundary Cut

## 13.1 Concept

Boundary features shall define geometry in two directional curve sets, providing more explicit control than ordinary lofts.

## 13.2 Inputs

Support:

- Direction 1 curves;
- Direction 2 curves;
- profiles;
- edges;
- sketch entities;
- face boundaries;
- points where valid.

## 13.3 Controls

For each direction:

- curve ordering;
- influence;
- tangent type;
- tangent magnitude;
- curvature continuity;
- connector alignment;
- trim behavior;
- closed-direction option;
- merge result or cut scope.

## 13.4 Continuity

Support:

- Contact;
- Tangent;
- Curvature;
- Direction Vector;
- Normal to Profile.

---

# 14. Hole Creation

## 14.1 Simple Hole

Simple Hole shall support:

- planar face or plane placement;
- diameter;
- depth;
- through-all;
- direction;
- end condition;
- body scope.

## 14.2 Hole Wizard

Hole Wizard shall be a multi-page or tabbed workflow:

1. **Type**
   - standard;
   - hole type;
   - size;
   - fit;
   - end condition;
   - thread/cosmetic thread;
   - countersink/counterbore/straight/tapped/pipe/legacy types as supported.

2. **Positions**
   - select planar or suitable faces;
   - place sketch points;
   - dimension and constrain positions;
   - place on multiple planar faces where supported;
   - use 3D sketch positions for multi-face hole placement where appropriate.

## 14.3 Advanced Hole

Support stacked near-side and far-side hole elements:

- counterbore;
- countersink;
- straight segment;
- taper;
- thread;
- custom stack definitions;
- near/far-side controls;
- element ordering.

## 14.4 Face use

A planar solid face is a principal Hole Wizard placement surface.

Curved faces may support appropriate location workflows, including 3D sketch or radial hole methods where the feature permits.

---

# 15. Fillets

## 15.1 Fillet types

Support:

- constant size;
- variable size;
- face fillet;
- full round;
- setback;
- asymmetric where supported;
- conic/Rho;
- curvature continuous;
- hold line;
- chord-width fillets where supported.

## 15.2 Selection

Users may select:

- edges;
- edge loops;
- faces;
- face pairs;
- hold lines;
- vertices;
- partial edges where supported.

## 15.3 Tangent propagation

A toggle shall include tangent-connected edges automatically.

## 15.4 Variable fillet

Support control points and radii along selected edges.

## 15.5 FilletXpert-style workflow

Where implemented, provide:

- add fillet;
- change fillet;
- remove fillet;
- corner alternatives;
- automatic feature recognition;
- preview of solution alternatives.

## 15.6 Failure handling

Diagnose:

- radius too large;
- local face collapse;
- self-intersection;
- zero-thickness;
- incompatible corner;
- interrupted tangency.

---

# 16. Chamfers

Support:

- angle-distance;
- distance-distance;
- vertex chamfer;
- equal-distance;
- face-face chamfer where applicable;
- offset face;
- tangent propagation;
- partial edge selection;
- body scope.

Selection and preview behavior shall parallel fillet behavior.

---

# 17. Shell

## 17.1 Core behavior

Shell removes selected faces and hollows one or more solid bodies to a specified wall thickness.

## 17.2 Inputs

- body or bodies;
- faces to remove;
- shell thickness;
- inward/outward direction;
- multi-thickness faces;
- shell outward;
- preview.

## 17.3 Multi-thickness shell

Users may assign different thickness values to selected faces.

## 17.4 Failure diagnosis

Report:

- thickness greater than local radius;
- offset self-intersection;
- disappearing faces;
- impossible corner;
- nonmanifold result.

The diagnostic UI should identify problem faces and offer section preview.

---

# 18. Draft

## 18.1 Draft types

Support:

- Neutral Plane;
- Parting Line;
- Step Draft.

## 18.2 Neutral-plane draft

Inputs:

- neutral plane or planar face;
- faces to draft;
- draft angle;
- pull direction;
- reverse direction;
- face propagation.

## 18.3 Parting-line draft

Inputs:

- parting line edges or curves;
- pull direction;
- drafted faces;
- angle.

## 18.4 Draft analysis

Evaluation tools shall color faces by positive, negative, and neutral draft relative to pull direction.

---

# 19. Rib

## 19.1 Input sketch

A Rib feature may use an open or closed sketch, generally representing the rib centerline or profile.

Sketches may be created:

- on a standard plane;
- on a reference plane;
- on a planar solid face;
- in a plane intersecting the base body.

## 19.2 Controls

Support:

- thickness;
- one side;
- both sides;
- symmetric;
- parallel to sketch;
- normal to sketch;
- draft angle;
- reverse material side;
- extend profile to body;
- merge result;
- body scope.

## 19.3 Validation

Diagnose whether the rib reaches/intersects the target body and whether resulting geometry is valid.

---

# 20. Wrap

## 20.1 Purpose

Wrap projects or maps sketch geometry onto selected faces to create:

- emboss;
- deboss;
- scribe.

## 20.2 Inputs

- sketch;
- target face or faces;
- wrap method;
- depth for emboss/deboss;
- direction and reverse;
- body scope.

## 20.3 Face types

Support shall distinguish:

- analytical faces such as planar, cylindrical, or conical;
- spline/non-analytical faces where a spline-surface wrap method is available;
- unsupported faces with clear explanation.

## 20.4 Sketch requirements

The sketch shall satisfy the selected wrap method’s requirements and be positioned relative to the target face.

---

# 21. Dome

Support creating a dome on selected planar or nonplanar faces where valid.

Controls:

- dome height;
- reverse direction;
- elliptical dome;
- constraint points or curves where supported;
- continuous dome option.

---

# 22. Indent

Indent shall create geometry based on a target body and tool body.

Support:

- target body;
- tool body or bodies;
- clearance;
- thickness;
- cut/remove options;
- keep tool body;
- affected-body scope.

---

# 23. Flex

Support flex deformation types:

- Bending;
- Twisting;
- Tapering;
- Stretching.

Controls:

- body selection;
- triad;
- bend axis;
- trim planes;
- angle;
- radius;
- twist;
- taper factor;
- stretch distance;
- preserve hard edges where supported.

---

# 24. Deform

Support deformation modes such as:

- Point;
- Curve to Curve;
- Surface Push.

Controls shall include:

- bodies/faces;
- source and target curves;
- deform region;
- stiffness;
- tangent/curvature behavior;
- accuracy;
- fixed boundaries.

---

# 25. Freeform

Freeform shall allow shape editing by manipulating control curves and control points on selected faces.

Requirements:

- selected face set;
- continuity at boundaries;
- control-curve insertion;
- control-point insertion;
- triad manipulation;
- symmetry;
- direction constraints;
- preview;
- reset.

---

# 26. Shape/Scale Features

## 26.1 Scale

Support:

- uniform scaling;
- XYZ scaling;
- scale about centroid;
- scale about origin;
- scale about coordinate system;
- body selection;
- configuration-specific values.

## 26.2 Move Face

Support direct editing modes:

- Offset;
- Translate;
- Rotate.

Inputs:

- selected faces;
- direction;
- distance or angle;
- triad;
- copy where appropriate;
- connected-face behavior.

## 26.3 Delete Face

Support:

- Delete;
- Delete and Patch;
- Delete and Fill.

The UI shall preview resulting topology and identify unpatchable selections.

## 26.4 Replace Face

Support replacing selected target faces with:

- surface face;
- solid face;
- plane where valid.

The system shall extend/trim adjacent geometry to the replacement when possible.

---

# 27. Mirror

## 27.1 Mirror types

Support mirroring:

- features;
- faces;
- solid bodies;
- surface bodies;
- selected geometry;
- entire part where appropriate.

## 27.2 Mirror reference

Valid references:

- plane;
- planar face;
- datum plane.

## 27.3 Controls

- features to mirror;
- faces to mirror;
- bodies to mirror;
- geometry pattern option;
- propagate visual properties;
- merge solids;
- knit surfaces;
- feature scope;
- preview.

## 27.4 Geometry pattern

Geometry Pattern shall copy solved geometry rather than re-solving each feature where allowed, improving performance but limiting cases involving feature-specific end conditions.

---

# 28. Linear Pattern

Support patterning:

- features;
- faces;
- bodies;
- fillets/chamfers;
- seed-only options;
- variable instances where supported.

Controls:

- Direction 1;
- direction reference:
  - edge;
  - line;
  - axis;
  - dimension direction;
  - planar face direction;
- spacing;
- count;
- reverse;
- Direction 2;
- skipped instances;
- modified instances;
- geometry pattern;
- vary sketch;
- pattern scope.

---

# 29. Circular Pattern

Inputs:

- axis;
- cylindrical face;
- circular edge;
- temporary axis;
- reference axis;
- sketch line where valid.

Controls:

- total angle;
- equal spacing;
- count;
- reverse;
- instances to skip;
- features/faces/bodies;
- geometry pattern;
- pattern scope.

---

# 30. Curve-Driven and Sketch-Driven Patterns

## 30.1 Curve-Driven Pattern

Support:

- seed feature/body;
- curve or sketch path;
- spacing or count;
- equal spacing;
- alignment method;
- tangent to curve;
- align to seed;
- offset curve;
- face normal reference;
- skipped instances.

## 30.2 Sketch-Driven Pattern

A sketch containing points defines pattern locations.

Requirements:

- select seed;
- select point sketch;
- optional reference point on seed;
- orientation behavior;
- body/feature scope.

## 30.3 Table-Driven Pattern

Support coordinate table input, editing, import/export, and pattern instances.

## 30.4 Fill Pattern

Support filling a bounded region with a pattern layout:

- perforation layout;
- circular/square/diamond/polygon patterns;
- boundary;
- spacing;
- margin;
- seed feature;
- skipped instances.

---

# 31. Multibody Part Modeling

## 31.1 Creating multiple bodies

Extrude, revolve, sweep, loft, boundary, thicken, and other additive features may create separate bodies when:

- geometry does not intersect existing solids;
- Merge Result is disabled;
- explicit new-body mode is selected.

SOLIDWORKS supports multiple separate extrude, revolve, loft, and sweep bodies in one part document. TurboForge shall treat multibody modeling as a native workflow rather than an exception.

## 31.2 Solid Bodies folder

The Solid Bodies folder shall:

- list every solid body;
- display body count;
- support rename;
- show/hide;
- isolate;
- delete/keep;
- assign material;
- assign appearance;
- save body;
- insert into new part;
- create body folder;
- select body;
- zoom to selection.

## 31.3 Surface Bodies folder

Equivalent body-management behavior shall apply to surface bodies.

## 31.4 Body visibility

Bodies shall have independent visibility.

Support:

- Hide;
- Show;
- Isolate;
- Show Hidden Bodies;
- transparency;
- display state persistence.

## 31.5 Body material

Permit:

- part-level material;
- body-level material overrides;
- visual indication of overrides;
- mass-property recomputation.

---

# 32. Combine

The Combine command shall operate on solid bodies using:

- Add;
- Subtract;
- Common.

## 32.1 Add

Joins selected intersecting or touching bodies into one valid solid body.

## 32.2 Subtract

Inputs:

- main body;
- one or more tool bodies.

Optionally retain tool bodies where supported.

## 32.3 Common

Keeps only overlapping volume shared by selected bodies.

## 32.4 Validation

Report:

- nonintersecting bodies;
- invalid nonmanifold result;
- zero-thickness contact;
- unsupported body type.

---

# 33. Intersect

Intersect shall use solids, surfaces, and planes to calculate enclosed regions.

Workflow:

1. Select intersecting bodies, surfaces, or planes.
2. Compute regions.
3. Display region list.
4. User excludes or includes regions.
5. Options:
   - merge result;
   - consume surfaces;
   - cap planar openings where supported;
   - create internal regions.
6. Accept resulting body set.

---

# 34. Split

## 34.1 Purpose

Split divides a solid or surface body using trim tools.

Trim tools may include:

- planes;
- planar faces;
- surfaces;
- sketches converted to suitable splitting surfaces;
- faces;
- bodies.

## 34.2 Split PropertyManager

Support:

- trim tools;
- cut part;
- resulting bodies list;
- checkboxes for bodies to keep/save;
- consume cut bodies;
- file names;
- save locations;
- create assembly;
- propagate visual properties;
- preview.

## 34.3 Original body behavior

The original part retains its feature history plus a Split feature. Rolling back above or suppressing the Split feature shall expose the original pre-split body state.

---

# 35. Save Bodies

Save Bodies shall:

- list selected bodies;
- assign file names and paths;
- create separate part files;
- optionally create an assembly;
- preserve derived linkage to the master part;
- propagate custom properties and visual properties where supported;
- handle duplicate names;
- show missing-path errors.

---

# 36. Move/Copy Bodies

SOLIDWORKS supports moving, rotating, copying, or positioning solid and surface bodies in multibody parts. TurboForge shall provide equivalent behavior.

## 36.1 Translate/Rotate mode

Controls:

- bodies to move/copy;
- copy toggle;
- number of copies;
- translation XYZ;
- reference direction;
- rotation angle;
- rotation axis;
- triad;
- move relative to selected coordinate system.

## 36.2 Constraints mode

Support mate-like body positioning:

- coincident;
- concentric;
- parallel;
- perpendicular;
- tangent;
- distance;
- angle.

## 36.3 Preview and validity

Movement shall preview interactively and report body collisions or invalid self-intersections where relevant.

---

# 37. Delete/Keep Body

The command shall allow:

- delete selected bodies;
- keep selected bodies and delete all others;
- apply to solid or surface bodies;
- retain body names and references where possible;
- show dependent features;
- suppress/unsuppress by configuration.

---

# 38. Thicken and Thickened Cut

## 38.1 Thicken

Convert selected surface bodies or faces into solids by adding thickness:

- one side;
- opposite side;
- both sides;
- thickness;
- create solid;
- merge result.

## 38.2 Thickened Cut

Use a surface or selected faces to remove material with a specified thickness.

Failure handling shall diagnose offset self-intersection and local-radius limitations.

---

# 39. Cut With Surface

Inputs:

- cutting surface or plane;
- bodies to cut;
- side to remove;
- flip cut;
- body scope.

The cutting surface need not be planar if it validly divides the body.

---

# 40. Split Line

Split Line shall divide faces without removing material.

Types:

- Projection;
- Silhouette;
- Intersection.

Uses:

- create selectable face regions;
- apply local appearances;
- create draft boundaries;
- prepare face selections;
- define machining or annotation regions.

A sketch may be projected onto selected solid faces to create split face boundaries.

---

# 41. Reference Geometry

## 41.1 Reference Axis

Create axes from:

- cylindrical/conical face;
- circular edge;
- two planes;
- two points;
- line/edge;
- point and face;
- intersections of planes.

Uses:

- revolves;
- circular patterns;
- dimensions;
- coordinate systems;
- measurements;
- mates;
- plane creation.

## 41.2 Reference Point

Create points from:

- vertex;
- sketch point;
- arc/circle center;
- face center;
- intersection of curves/edges;
- axis-plane intersection;
- axis-surface intersection;
- projected point;
- distance along curve;
- multiple equally spaced points.

## 41.3 Coordinate System

Define:

- origin;
- X axis direction;
- Y axis direction;
- handedness;
- reverse directions;
- body/entity associations.

Uses:

- export;
- mass properties;
- CAM;
- scale;
- move/copy body;
- simulation;
- automation.

## 41.4 Center of Mass

Create a reference center-of-mass feature linked to current mass properties.

## 41.5 Bounding Box

Create a bounding box based on:

- best fit;
- custom plane;
- body selection;
- part orientation.

Expose dimensions as properties.

---

# 42. Curves

Support:

- Projected Curve;
- Composite Curve;
- Curve Through XYZ Points;
- Curve Through Reference Points;
- Helix/Spiral;
- Intersection Curve;
- Split Line;
- Face Curves;
- silhouette-related curves where supported.

## 42.1 Helix/Spiral

Inputs:

- circle sketch;
- pitch and revolution;
- height and revolution;
- height and pitch;
- variable pitch;
- start angle;
- clockwise/counterclockwise;
- taper angle.

Uses:

- threads;
- springs;
- sweeps;
- path-driven patterns.

## 42.2 Composite Curve

Combine connected sketch entities, edges, and curves into one selectable curve object without destroying source geometry.

---

# 43. Surfaces Used in Solid Modeling

Although this document focuses on solid parts, surface tools are essential to advanced solid construction.

## 43.1 Surface sources

Support:

- Extruded Surface;
- Revolved Surface;
- Swept Surface;
- Lofted Surface;
- Boundary Surface;
- Planar Surface;
- Offset Surface;
- Ruled Surface;
- Filled Surface;
- Knit Surface;
- Trim Surface;
- Extend Surface;
- Untrim Surface;
- Delete Face;
- Replace Face;
- Radiate Surface;
- Mid Surface.

## 43.2 Solid/surface interoperability

Users shall be able to:

- select solid faces as source faces for surfaces;
- offset solid faces into surface bodies;
- use surfaces to cut solids;
- knit surfaces into closed solids;
- thicken surfaces;
- replace solid faces with surfaces;
- use surfaces as split tools;
- sketch on planar surface faces;
- project sketches to curved surface faces.

SOLIDWORKS 2026 allows surface extrudes from solid or surface faces, with separate selection behavior for 2D and 3D faces. TurboForge shall provide equivalent explicit face-selection behavior.

## 43.3 Knit Surface

Knit shall:

- join adjacent surface faces;
- merge entities;
- attempt to form solid;
- show gap tolerance;
- display open edges;
- create one surface body or solid body.

---

# 44. Imported Geometry and Feature Recognition

## 44.1 Import formats

The part system should support, as licensed and technically available:

- STEP;
- Parasolid;
- IGES;
- ACIS;
- STL;
- OBJ;
- 3MF;
- native CAD translators;
- DXF/DWG sketches;
- point/mesh formats.

## 44.2 Imported feature

Imported geometry shall appear as:

- Imported feature;
- one or more solid/surface/mesh bodies;
- linked imported body where 3D Interconnect-style linking is enabled.

## 44.3 Import diagnostics

Import Diagnostics shall identify and repair:

- faulty faces;
- gaps;
- short edges;
- invalid topology;
- unhealed surfaces;
- nonmanifold geometry.

## 44.4 Feature recognition

Feature recognition may identify:

- extrudes;
- revolves;
- holes;
- fillets;
- chamfers;
- patterns;
- drafts.

Recognized features shall become editable parametric features where successful.

## 44.5 Direct editing fallback

When feature recognition is incomplete, users shall still be able to:

- Move Face;
- Delete Face;
- Replace Face;
- offset faces;
- add cuts and bosses;
- create sketches on planar imported faces;
- reference imported edges and vertices.

---

# 45. Mesh and Hybrid BREP Parts

## 45.1 Mesh body selection

Users shall be able to select:

- mesh body;
- mesh facets;
- recognized mesh regions;
- mixed BREP/mesh edges and vertices where supported.

## 45.2 Conversion

Support:

- graphics mesh to mesh BREP;
- mesh BREP to standard BREP for recognized regions;
- convert mesh body;
- segment imported mesh;
- create surfaces from mesh;
- hybrid body workflows.

## 45.3 Feature support

Where hybrid BREP is supported, ordinary solid features may be added to recognized standard BREP regions while mesh regions remain in the same body.

The UI shall identify feature limitations before command execution.

---

# 46. Direct Editing and Instant Manipulation

## 46.1 Instant3D-style behavior

When enabled, selecting a feature or face may display:

- depth handles;
- dimension handles;
- direction arrows;
- drag manipulators;
- feature-edit shortcuts.

Users shall be able to drag to change:

- extrusion depth;
- revolve angle;
- fillet radius;
- chamfer size;
- feature position where dimensions permit.

## 46.2 Dynamic dimension entry

Dragging a handle shall show an editable dimension box.

## 46.3 Safety

Direct manipulation shall not silently sever equations, configurations, or external references. The UI shall show what parameter is being changed.

---

# 47. Feature Editing

## 47.1 Edit Feature

The user may:

- double-click feature dimensions;
- right-click > Edit Feature;
- select feature and use context toolbar;
- use breadcrumbs;
- edit from FeatureManager.

Edit Feature shall reopen the original PropertyManager with saved inputs.

## 47.2 Edit Sketch

For sketch-driven features, Edit Sketch shall enter the absorbed/source sketch.

## 47.3 Edit Sketch Plane

Permit changing the sketch support to a new plane or planar face, with dependency warnings.

## 47.4 Dynamic dimension edit

Double-clicking visible dimensions shall permit numeric edits without opening the full feature panel where safe.

## 47.5 Drag reorder

Features may be moved earlier or later in the tree only when:

- required parents remain earlier;
- children remain later;
- references are valid.

Invalid drops shall show a prohibited cursor and explanation.

---

# 48. Parent/Child Dependencies

## 48.1 Parent/Child command

Right-clicking a feature and selecting Parent/Child shall display:

- parent features/sketches/reference geometry;
- child features;
- external references;
- links to select or navigate to each item.

## 48.2 Suppression dependency

Suppressing a parent may suppress or fail dependent children.

Unsuppress behavior shall follow explicit dependency rules rather than silently restoring unrelated child states.

## 48.3 Dependency editing

When replacing or deleting a parent reference, the system shall show affected children and provide repair workflows.

---

# 49. Rollback Bar

## 49.1 Purpose

The rollback bar temporarily restores the model to an earlier point in feature history.

## 49.2 Interaction

- pointer changes over the rollback bar;
- drag upward to roll back before later features;
- drag downward to roll forward;
- right-click feature > Rollback;
- roll into absorbed features where supported.

## 49.3 Behavior while rolled back

Features below the bar are temporarily inactive.

The user may:

- inspect geometry;
- edit earlier features;
- insert new features;
- diagnose where failure begins.

## 49.4 Exit rollback

Return bar to bottom or choose Roll to End.

The system shall rebuild later features and report failures.

---

# 50. Freeze Bar

Where supported, the freeze bar shall prevent rebuild of stable early features.

Requirements:

- enable in options;
- drag freeze bar;
- frozen features marked visually;
- reduced rebuild time;
- clear limitations on editing frozen features;
- unfreeze workflow;
- warning when external changes affect frozen geometry.

---

# 51. Suppression

Features shall support:

- Suppress;
- Unsuppress;
- Suppress with Dependents;
- configuration-specific suppression;
- suppress all instances or selected pattern instances;
- lightweight/deferred suppression where applicable.

Suppressed features remain in history but do not contribute geometry in the active configuration.

---

# 52. Configurations and Design Variants

## 52.1 ConfigurationManager

Provide a dedicated tree for:

- configurations;
- derived configurations;
- display states;
- configuration properties;
- preview.

## 52.2 Configurable parameters

Features may vary by configuration through:

- dimension values;
- suppression;
- end conditions where supported;
- material;
- custom properties;
- body inclusion;
- pattern counts;
- feature parameters.

## 52.3 Configure Feature/Dimension

Right-clicking a configurable item shall open a table to set values across configurations.

## 52.4 Design tables

Support spreadsheet-driven:

- dimensions;
- suppression;
- configurations;
- materials;
- custom properties;
- feature parameters.

TurboForge may expose this through GridBase or an open tabular configuration model.

---

# 53. Equations and Global Variables

## 53.1 Equation manager

Support:

- global variables;
- dimension equations;
- feature suppression equations;
- comments;
- evaluation order;
- unit-aware expressions;
- built-in functions;
- external equation file linkage where supported.

## 53.2 Linking dimensions

Dimensions may be linked by:

- global variable;
- equation;
- shared value;
- configuration table.

## 53.3 Error states

Report:

- circular dependency;
- undefined variable;
- unit mismatch;
- suppressed reference;
- equation evaluation failure.

---

# 54. Materials, Appearances, and Physical Properties

## 54.1 Material

Assign at:

- part level;
- body level.

Material controls:

- density;
- elastic properties;
- thermal properties;
- appearance defaults;
- manufacturing metadata.

## 54.2 Appearance hierarchy

Appearance may be assigned to:

- face;
- feature;
- body;
- part.

The system shall show precedence and permit removal at each level.

## 54.3 Mass properties

Evaluate:

- mass;
- volume;
- surface area;
- center of mass;
- principal axes;
- moments of inertia;
- bounding box;
- density.

Mass-property results shall update after rebuild.

## 54.4 Section properties

Support planar section-property analysis on selected faces or sketch regions.

---

# 55. Evaluate Tools

The Evaluate environment shall include:

- Measure;
- Mass Properties;
- Section Properties;
- Interference Detection where relevant;
- Draft Analysis;
- Undercut Analysis;
- Thickness Analysis;
- Deviation Analysis;
- Zebra Stripes;
- Curvature;
- Check;
- Geometry Analysis;
- Compare Documents/Geometry where licensed;
- Performance Evaluation;
- Sensors.

## 55.1 Measure

Measure selected:

- points;
- vertices;
- edges;
- faces;
- planes;
- axes;
- bodies.

Report:

- distance;
- minimum distance;
- angle;
- radius;
- diameter;
- length;
- area;
- coordinates;
- XYZ delta.

## 55.2 Check

Check model for:

- invalid faces;
- invalid edges;
- short edges;
- minimum radius;
- self-intersection;
- topology issues.

---

# 56. Section Views

## 56.1 Section View

Support sectioning by:

- standard plane;
- reference plane;
- planar face;
- multiple section planes;
- offset distance;
- rotation;
- cap display;
- section color;
- show section surface.

## 56.2 Dynamic section

Where supported, provide on-screen manipulators to drag and rotate section planes.

## 56.3 Selection in section view

Sectioning shall facilitate selection of internal faces and features without modifying the model.

---

# 57. Display and Visibility

## 57.1 Display styles

Support:

- Wireframe;
- Hidden Lines Visible;
- Hidden Lines Removed;
- Shaded;
- Shaded With Edges;
- perspective.

## 57.2 Hide/Show items

Global controls shall cover:

- sketches;
- planes;
- axes;
- temporary axes;
- origins;
- points;
- coordinate systems;
- curves;
- annotations;
- dimensions.

## 57.3 Hide/show geometry

Users may hide/show:

- bodies;
- faces where supported;
- sketches;
- features by hiding their bodies/faces where applicable;
- reference geometry;
- surface bodies.

## 57.4 Isolate

Isolate selected bodies, faces, or components by hiding or making others transparent.

Support:

- temporary state;
- save as display state;
- exit isolate.

---

# 58. Mouse and Keyboard Navigation

The part environment shall use the same foundational navigation model as the sketch specification.

## 58.1 Mouse

| Action | Input |
|---|---|
| Rotate model | Middle-mouse drag |
| Rotate around selected pivot | Middle-click/select pivot then middle-drag |
| Pan | Ctrl + middle-drag |
| Dynamic zoom | Shift + middle-drag |
| Wheel zoom | Mouse wheel |
| Context menu | Right-click |
| Mouse gestures | Right-drag |
| Select | Left-click |
| Window/crossing select | Left-drag in empty area |

## 58.2 Keyboard

Recommended defaults:

- F: Zoom to Fit;
- Spacebar: View Orientation;
- Ctrl+1 through Ctrl+7: standard and isometric views;
- Ctrl+8 or configured equivalent: Normal To;
- arrow keys: rotate;
- Ctrl+arrow: pan;
- S: shortcut bar;
- Esc: cancel command/clear selection;
- Delete: delete selected feature/entity;
- Ctrl+B: rebuild;
- Ctrl+Q: force rebuild;
- Ctrl+Z: undo;
- Ctrl+Y: redo;
- Ctrl+S: save;
- Tab: hide entity/component under pointer where supported;
- Shift+Tab: show hidden entity where supported.

Shortcuts shall be customizable and shall not be treated as immutable API behavior.

---

# 59. Breadcrumbs

Selection breadcrumbs shall display the hierarchy of the selected object, such as:

- vertex;
- edge;
- face;
- feature;
- body;
- part.

Users shall be able to:

- select any level;
- access context toolbar;
- edit feature;
- hide/show;
- inspect parents;
- choose body rather than face;
- navigate without locating the item in a large tree.

---

# 60. Context Toolbars and Menus

## 60.1 Face context

Typical commands:

- Sketch;
- Normal To;
- Extruded Boss/Base;
- Extruded Cut;
- Hole Wizard;
- Fillet;
- Chamfer;
- Shell/remove face;
- Move Face;
- Delete Face;
- Appearance;
- Measure;
- Hide;
- Select Tangency;
- Select Loop.

## 60.2 Edge context

Typical commands:

- Fillet;
- Chamfer;
- Convert Entities;
- Select Loop;
- Select Tangency;
- Measure;
- create axis/plane where valid.

## 60.3 Feature context

Typical commands:

- Edit Feature;
- Edit Sketch;
- Suppress;
- Delete;
- Parent/Child;
- Rollback;
- Rename;
- Appearance;
- Configure Feature;
- Add to Favorites;
- What’s Wrong.

## 60.4 Body context

Typical commands:

- Hide/Show;
- Isolate;
- Material;
- Appearance;
- Move/Copy;
- Delete/Keep;
- Save Body;
- Insert into New Part;
- Rename;
- Mass Properties;
- Export.

---

# 61. Rebuild and Error Handling

## 61.1 Rebuild

Support:

- automatic rebuild;
- manual rebuild;
- force rebuild;
- rebuild only changed features;
- rebuild all configurations where requested.

## 61.2 Feature states

Show:

- up to date;
- needs rebuild;
- warning;
- error;
- frozen;
- suppressed;
- dangling;
- external-reference warning;
- imported/link out of date.

## 61.3 What’s Wrong

Selecting an error or warning shall open a contextual panel describing:

- failing feature;
- error type;
- likely cause;
- affected references;
- suggested corrective actions;
- links to edit feature/sketch;
- zoom/select problematic geometry.

SOLIDWORKS 2026 provides contextual What’s Wrong information from the tree, breadcrumbs, and graphics area. TurboForge shall provide equivalent direct diagnostics.

## 61.4 Common feature errors

Required diagnostics:

- missing profile;
- invalid open contour;
- self-intersecting sketch;
- zero-thickness geometry;
- nonmanifold result;
- no body intersection;
- invalid merge;
- end condition cannot find target;
- missing face/edge reference;
- guide curve does not intersect profile;
- shell offset failure;
- fillet radius too large;
- draft direction invalid;
- pattern instance failure;
- circular reference;
- body scope empty;
- imported geometry invalid;
- surface cannot knit;
- split tool does not intersect body.

---

# 62. Zero-Thickness Geometry

The kernel shall reject or explicitly flag geometry in which solids meet only at:

- a single point;
- a single edge;
- a nonmanifold condition.

The preview shall identify the problematic region and suggest:

- add overlap;
- modify dimension;
- change contour;
- disable merge and create a separate body;
- add fillet/chamfer;
- change feature order.

---

# 63. Feature Order and Design Intent

## 63.1 History-based modeling

Features rebuild in tree order.

A later feature may reference earlier geometry, but an earlier feature may not directly reference geometry created later without a special external or history-independent mechanism.

## 63.2 Recommended modeling semantics

The system should encourage:

- stable datum references;
- master sketches;
- explicit design intent;
- avoiding fragile edge references when a plane/axis/sketch is more stable;
- patterns rather than repeated independent features;
- shared sketches where intentional;
- multibody modeling for top-down form development;
- late fillets/chamfers when appropriate.

## 63.3 Entity naming

TurboForge should support semantic names for:

- features;
- bodies;
- faces;
- datum planes;
- axes;
- sketches;
- dimensions.

Examples:

- `Pump_Base_Extrusion`;
- `Seal_Face`;
- `Nozzle_Centerline`;
- `Mounting_Plane`;
- `Bolt_Circle_Sketch`.

---

# 64. Derived and Inserted Parts

## 64.1 Insert Part

Allow another part to be inserted into the active part with selectable transfer of:

- solid bodies;
- surface bodies;
- planes;
- axes;
- sketches;
- coordinate systems;
- custom properties;
- material;
- cut-list properties.

## 64.2 Derived linkage

Inserted geometry may remain linked to the source part.

Controls:

- break link;
- lock external references;
- change source;
- update;
- include/exclude transferred entities.

## 64.3 Mirror Part

Create an opposite-hand derived part using a plane or planar face.

Options may include:

- solid bodies;
- surface bodies;
- sheet metal information;
- custom properties;
- coordinate systems;
- material;
- geometry-only or feature-linked behavior.

---

# 65. External References and In-Context Geometry

Even within part workflows, geometry may reference:

- inserted parts;
- assembly context;
- external sketches;
- linked imported files;
- derived bodies.

The system shall display:

- in-context;
- out-of-context;
- locked;
- broken;
- dangling;
- read-only;
- source document.

Commands:

- List External References;
- Lock;
- Unlock;
- Break;
- Replace Source;
- Open Source;
- Update.

No external reference shall be broken silently.

---

# 66. Part Export and Manufacturing Handoff

Support export of:

- native project format;
- STEP;
- Parasolid;
- IGES;
- ACIS;
- STL;
- 3MF;
- OBJ where appropriate;
- DXF/DWG from planar faces or sketches;
- PDF/3D PDF where supported;
- neutral tessellated visualization format.

## 66.1 Export selected bodies

Allow selected body export without requiring the entire part.

## 66.2 Export coordinate system

Allow selection of export coordinate system and orientation.

## 66.3 Planar-face DXF workflow

Typical workflow:

1. Select planar face.
2. Export to DXF/DWG.
3. Choose face/loops/sketches.
4. map entities;
5. preview;
6. save.

---

# 67. Performance Requirements

## 67.1 Interactive performance

The system shall preserve responsive:

- rotate;
- pan;
- zoom;
- preselection;
- simple feature previews;
- tree selection;
- dimension dragging.

## 67.2 Large part controls

Support:

- feature freeze;
- reduced preview quality;
- lightweight display bodies;
- image-quality settings;
- deferred rebuild;
- body/feature isolation;
- simplified configurations;
- performance evaluation.

## 67.3 Performance Evaluation

Report:

- slow rebuild features;
- high graphics triangle counts;
- expensive patterns;
- imported geometry cost;
- circular dependencies;
- external-reference delays;
- high-complexity fillets;
- sketch solve time.

---

# 68. Undo, Redo, and Transaction Behavior

Feature creation, edit, delete, reorder, suppress, and body operations shall be undoable.

Requirements:

- one logical command equals one undo transaction where practical;
- failed feature creation leaves no partial feature unless explicitly retained for repair;
- cancel restores the pre-command state;
- multi-step operations group appropriately;
- undo/redo history identifies command names.

---

# 69. AI-Native Enhancements for TurboForge

TurboForge should preserve the SOLIDWORKS mental model while improving explainability, openness, and automation.

## 69.1 Natural-language feature creation

Examples:

- “Extrude this contour 25 mm symmetrically.”
- “Cut these four holes through all bodies.”
- “Create a plane tangent to this cylinder and parallel to the Front Plane.”
- “Shell the housing to 3 mm and leave these two faces open.”
- “Pattern this rib eight times around the shaft axis.”

The AI shall populate, not bypass, the ordinary feature PropertyManager so every parameter remains visible and editable.

## 69.2 Explainable feature intent

Every feature shall expose:

- why each reference was selected;
- what body it affects;
- what dependencies it creates;
- which design requirement it satisfies;
- expected downstream impact.

## 69.3 Reference-stability assistant

Warn when the user selects a fragile generated edge and suggest a more stable reference such as:

- datum plane;
- named face;
- master sketch;
- axis;
- coordinate system.

## 69.4 Semantic face and body identity

Allow users and agents to assign persistent semantic labels to faces and bodies.

## 69.5 Feature-diff view

Between revisions, show:

- added features;
- deleted features;
- changed dimensions;
- changed references;
- changed body count;
- changed mass;
- changed topology;
- downstream drawing/BOM impact.

## 69.6 Open model graph

Serialize:

- features;
- sketches;
- bodies;
- topology;
- dimensions;
- relations;
- dependencies;
- materials;
- configurations;
- audit history;

in an open, human-readable schema alongside the exact geometric kernel representation.

## 69.7 Pre-commit geometry validation

Before accepting an AI-generated or human-generated change:

- rebuild;
- run geometry check;
- detect zero-thickness;
- identify broken references;
- evaluate mass changes;
- compare against design rules;
- show affected deliverables.

## 69.8 Credibility chain

Every generated feature shall be traceable to:

- requirement;
- engineering calculation;
- selected standard;
- source data;
- human approval;
- resulting drawing or manufacturing artifact.

---

# 70. Minimum Feature Inventory

## 70.1 Base/additive features

- Extruded Boss/Base
- Revolved Boss/Base
- Swept Boss/Base
- Lofted Boss/Base
- Boundary Boss/Base
- Rib
- Dome
- Indent
- Wrap
- Thicken

## 70.2 Cut features

- Extruded Cut
- Revolved Cut
- Swept Cut
- Lofted Cut
- Boundary Cut
- Hole Wizard
- Advanced Hole
- Simple Hole
- Thickened Cut
- Cut With Surface

## 70.3 Detail features

- Fillet
- Chamfer
- Shell
- Draft
- Flex
- Deform
- Freeform
- Scale

## 70.4 Pattern and symmetry

- Mirror
- Linear Pattern
- Circular Pattern
- Curve Driven Pattern
- Sketch Driven Pattern
- Table Driven Pattern
- Fill Pattern
- Variable Pattern where supported

## 70.5 Multibody

- Combine
- Intersect
- Split
- Save Bodies
- Move/Copy Bodies
- Delete/Keep Body
- Insert Part
- Mirror Part

## 70.6 Direct editing

- Move Face
- Delete Face
- Replace Face
- Offset Face where supported
- Instant3D-style manipulation

## 70.7 Reference geometry

- Plane
- Axis
- Point
- Coordinate System
- Center of Mass
- Bounding Box

## 70.8 Curves

- Helix/Spiral
- Projected Curve
- Composite Curve
- Curve Through XYZ Points
- Curve Through Reference Points
- Intersection Curve
- Split Line
- Face Curves

## 70.9 Evaluation/navigation

- Measure
- Mass Properties
- Section Properties
- Section View
- Draft Analysis
- Thickness Analysis
- Undercut Analysis
- Deviation Analysis
- Zebra Stripes
- Curvature
- Check
- Import Diagnostics
- Performance Evaluation
- Parent/Child
- What’s Wrong
- Rollback
- Freeze

---

# 71. Acceptance Criteria

A solid-part implementation is acceptable when a trained SOLIDWORKS user can perform the following without conceptual retraining:

1. Create a new part from a template.
2. Select Front, Top, Right, or a user-created plane and create a base sketch.
3. Create an extruded or revolved base feature.
4. Select a planar solid face and use it directly as the support for a new sketch.
5. Convert face edges into a sketch and create a boss or cut.
6. Create reference planes from offsets, angles, points, lines, faces, and midplanes.
7. Use a sketch as a profile, path, guide curve, axis, pattern layout, and split-line projection.
8. Create extrude, revolve, sweep, loft, and boundary bosses and cuts.
9. Create holes, ribs, shells, drafts, wraps, fillets, and chamfers.
10. Pattern and mirror features, faces, and bodies.
11. Create and manage multiple solid bodies.
12. combine, subtract, intersect, split, save, move, copy, delete, and keep bodies.
13. use surfaces to cut, split, replace, thicken, and form solids.
14. show, hide, isolate, rename, and assign materials to bodies.
15. edit feature definitions and absorbed sketches.
16. reorder features where dependencies permit.
17. use Parent/Child, rollback, suppression, and rebuild diagnostics.
18. repair missing references and failed features.
19. create configurations and equation-driven variants.
20. inspect mass, dimensions, draft, thickness, and geometry health.
21. import neutral geometry and continue modeling through direct edits and new parametric features.
22. export the finished part or selected bodies in neutral manufacturing formats.
23. review an auditable dependency graph from requirement to sketch to feature to body to deliverable.

---

# 72. Primary Reference Basis

This specification is grounded in SOLIDWORKS Design Help topics and conventions covering:

- Features;
- FeatureManager Design Tree;
- Planes and Selecting Reference Geometry;
- Sketching Concepts;
- Extruded, Revolved, Swept, Lofted, and Boundary Features;
- Fillets, Chamfers, Shells, Drafts, Ribs, Wraps, and Holes;
- Multibody Parts;
- Combine;
- Intersect;
- Split and Save Bodies;
- Move/Copy Bodies;
- Surface and Solid interoperability;
- Rollback Bar;
- Dependency Editing;
- What’s Wrong;
- imported and hybrid BREP geometry;
- body and feature selection.

Important implementation caveat: exact command placement, iconography, shortcut assignments, and availability vary by SOLIDWORKS version, license tier, add-ins, service pack, document context, and user customization. TurboForge should therefore preserve command semantics and workflows while allowing configurable UI placement.
