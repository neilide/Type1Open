# SOLIDWORKS 2D and 3D Sketch UI, Navigation, and Function Specification

**Document type:** Product parity / interaction specification  
**Target:** TurboForge sketching environment  
**Reference behavior:** SOLIDWORKS Design 2026 desktop conventions  
**Scope:** Part, assembly, and drawing sketch workflows, with emphasis on 2D sketches, 3D sketches, navigation, visibility, reuse, and sharing.

---

## 1. Purpose

This specification defines the user-interface behavior required to reproduce the practical sketching experience of SOLIDWORKS in an AI-native engineering platform. It covers:

- starting, editing, exiting, renaming, deleting, and suppressing sketches;
- selection of default planes, reference planes, planar faces, drawing sheets, and 3D sketch planes;
- 2D and 3D sketch entity creation;
- keyboard, mouse, view, and selection navigation;
- sketch constraints, dimensions, inferencing, snaps, and status feedback;
- transformation, projection, trim, offset, pattern, mirror, repair, and diagnostic commands;
- FeatureManager-style navigation and sketch visibility;
- use of one sketch by one or more downstream features;
- derived sketches, copied sketches, sketch blocks, library-style reuse, and external-reference behavior;
- collaboration and file-level sharing considerations;
- interaction-state, error-state, and implementation requirements.

The objective is functional parity in the user’s mental model, not visual imitation of proprietary icons.

---

## 2. Sketch Object Model

### 2.1 Sketch types

The system shall support the following sketch document objects:

1. **2D model sketch**
   - Lies on one planar support.
   - May be created on:
     - Front Plane;
     - Top Plane;
     - Right Plane;
     - user-created reference plane;
     - planar model face;
     - planar surface;
     - assembly reference plane or planar component face;
     - drawing sheet or active drawing view.
   - Uses local sketch X/Y coordinates.
   - All native entities are coplanar unless they are converted/projection references.

2. **3D sketch**
   - Exists in model XYZ space.
   - May contain:
     - free-space lines, points, splines, arcs, and supported curves;
     - entities constrained to global XY, YZ, or ZX planes;
     - entities constrained to a user-created 3D sketch plane;
     - entities constrained On Plane, On Face, or On Surface;
     - projected, intersection, silhouette, or converted geometry.
   - May contain multiple planar subsets in one sketch.

3. **3D sketch on plane**
   - A 3D sketch whose current creation context is an explicit plane.
   - Behaves like a planar sketch for entity input while retaining 3D-sketch membership and the ability to switch to other planes.

4. **Layout sketch**
   - A sketch used as controlling or skeleton geometry for a part or assembly.
   - May be shared by multiple features.
   - Must retain stable references and permit downstream feature consumption.

5. **Derived sketch**
   - A dependent copy of a source sketch placed on a different plane or planar face.
   - Geometry remains linked to the source.
   - Position, orientation, and scale are controlled as allowed by the derived-sketch relation.
   - Source edits propagate to the derived sketch.

6. **Sketch block**
   - A named group of sketch entities and dimensions treated as one reusable unit.
   - May be inserted multiple times.
   - Instances may retain link to a block definition or be exploded into independent entities.

7. **Drawing sketch**
   - Sheet sketch: belongs to the sheet.
   - View sketch: belongs to a drawing view and moves/scales with that view as appropriate.
   - Shall support geometry, dimensions, annotations, and blocks appropriate to drawing mode.

### 2.2 Core sketch properties

Each sketch object shall store:

- persistent unique identifier;
- user-visible name;
- sketch type;
- owning document;
- owning component/context for assembly sketches;
- support reference:
  - plane ID;
  - planar face ID;
  - sheet ID;
  - drawing-view ID;
  - none for free 3D sketch;
- local coordinate system and transform to model coordinates;
- entity collection;
- relation collection;
- dimension collection;
- construction geometry state per entity;
- visibility state;
- suppression state;
- consumed/shared state;
- external-reference state;
- derived-source reference, where applicable;
- block definitions and instances;
- sketch picture references;
- display color/status;
- edit-lock and collaboration metadata;
- revision and audit history.

---

## 3. Principal UI Regions

### 3.1 CommandManager / command ribbon

The command area shall be context-sensitive.

When no sketch is active, the Sketch tab shall show commands including:

- Sketch;
- 3D Sketch;
- Sketch on Plane where relevant;
- entity commands;
- Convert Entities;
- Intersection Curve;
- Project Curve entry point;
- reference geometry entry points;
- sketch picture;
- block insertion;
- sketch pattern and mirror tools where context permits.

When a sketch is active, the command area shall prioritize:

- active entity command;
- Smart Dimension;
- Add Relations / Display-Delete Relations;
- Trim / Extend;
- Offset / Convert;
- Mirror / Dynamic Mirror;
- Linear Sketch Pattern / Circular Sketch Pattern;
- Move / Copy / Rotate / Scale / Stretch;
- Construction Geometry;
- Repair Sketch;
- Fully Define Sketch;
- Exit Sketch.

Spline and block tools may be placed on dedicated tabs or flyouts, consistent with SOLIDWORKS’ separation of spline and block tool groups.

### 3.2 FeatureManager-style navigation tree

The left navigation tree shall contain:

- document origin;
- default planes;
- user-created reference geometry;
- sketches in feature-history order;
- features consuming sketches;
- absorbed sketches nested beneath features where configured;
- sketch blocks or block definitions;
- folders and user-created groups.

Each sketch row shall expose:

- sketch icon reflecting 2D, 3D, derived, shared, or externally referenced state;
- name;
- visibility indicator;
- suppression indicator;
- error/warning indicator;
- external-reference indicator;
- fully-defined / under-defined status where useful;
- context-menu access.

### 3.3 PropertyManager

The PropertyManager shall replace or overlay the tree while a command is active and shall include:

- selection boxes;
- geometric parameters;
- relation options;
- dimensions;
- direction/reverse controls;
- construction-geometry toggle;
- “For construction” where applicable;
- add-dimension controls;
- preview;
- green accept;
- red cancel;
- help;
- pin/keep-open behavior where useful.

### 3.4 Graphics area

The graphics area shall provide:

- sketch grid if enabled;
- origin and axes;
- sketch plane shading if enabled;
- inferencing lines;
- relation glyphs;
- dimension preview;
- rubber-band preview;
- cursor badges for relation candidates and command state;
- shaded sketch contours;
- selected-contour shading;
- triad or 3D axes for 3D sketching;
- temporary plane indicators;
- active-plane indicator.

### 3.5 Confirmation corner

While editing a sketch, the upper-right confirmation area shall provide:

- Exit Sketch / accept;
- Cancel sketch edit where cancel is meaningful;
- command-specific confirmation state.

### 3.6 Heads-up View toolbar

The graphics-area view toolbar shall include:

- Zoom to Fit;
- Zoom to Area;
- Previous View;
- Section View;
- View Orientation;
- Display Style;
- Hide/Show Items;
- perspective and camera options where applicable.

---

## 4. Starting a 2D Sketch

### 4.1 Valid entry sequences

The system shall support all common ordering patterns:

#### A. Select support, then start sketch

1. User selects a default plane, reference plane, or planar face.
2. User invokes **Sketch**.
3. The system opens a new 2D sketch on that support.
4. Unless disabled, the view changes to Normal To the sketch plane.
5. The sketch origin and local axes become available.

#### B. Start sketch, then select support

1. User invokes **Sketch** without a valid support selected.
2. The system enters plane-selection mode.
3. Valid planes and planar faces highlight on hover.
4. User selects one support.
5. The system opens the sketch.

#### C. Invoke a sketch entity in an empty part

1. User invokes Line, Circle, Rectangle, or another entity tool.
2. If no sketch exists and no support is selected, the system requests a plane.
3. After support selection, the originally requested entity command remains active.

#### D. Invoke a feature that requires a profile

1. User invokes Extruded Boss/Base, Revolved Boss/Base, or another profile feature.
2. If no valid sketch/profile is selected, the system requests a sketch plane.
3. The sketch opens with the feature workflow pending.
4. On sketch exit, the feature PropertyManager resumes.

### 4.2 Support validation

A 2D sketch may be started only on:

- a reference plane;
- a planar face;
- a planar surface;
- a valid drawing sheet;
- a valid drawing view plane.

A nonplanar face shall not be accepted for an ordinary 2D sketch. The UI shall offer appropriate alternatives such as:

- 3D Sketch;
- Spline on Surface;
- Offset on Surface;
- projected curve workflow;
- create tangent/reference plane.

### 4.3 Plane orientation

The selected initial sketch plane establishes the part’s design orientation relative to standard Front, Top, and Right views. The system shall not silently relabel standard planes after geometry is created.

### 4.4 Automatic view orientation

Default behavior:

- on entering a 2D sketch, orient **Normal To**;
- on exiting, preserve the current view unless a feature workflow requests another view;
- allow a setting to disable automatic rotation normal to the sketch plane;
- preserve user zoom level where practical;
- support a second Normal To invocation that flips the viewing direction 180 degrees.

---

## 5. Starting a 3D Sketch

### 5.1 Entry

The user shall be able to start a 3D sketch by:

- Sketch tab > 3D Sketch;
- Insert > 3D Sketch;
- a command requiring a 3D path;
- selecting an existing 3D sketch and choosing Edit Sketch.

A 3D sketch does not require an initial planar support.

### 5.2 Initial coordinate context

On entry, the system shall show:

- global origin;
- XYZ axes or triad;
- current working-plane indicator;
- cursor feedback identifying XY, YZ, ZX, On Plane, On Face, or On Surface mode.

### 5.3 Switching 3D sketch planes

During 3D sketch entity creation:

- pressing **Tab** cycles among the available orthogonal planes at the current point, typically XY, YZ, and ZX;
- the plane glyph and cursor orientation update immediately;
- entities created after the switch lie on the selected plane until the plane changes again;
- the plane lock shall be visually persistent;
- a user may click a planar face or explicit 3D sketch plane to change context;
- the system shall support creation of a plane parallel to the screen through a selected point or reference.

### 5.4 Explicit 3D sketch planes

The command **Plane** within an active 3D sketch shall open a Sketch Plane PropertyManager.

The user shall be able to define a plane by appropriate references, such as:

- planar face or existing plane;
- point plus plane;
- line/edge plus point;
- three points;
- parallel, perpendicular, angle, or offset conditions where geometrically valid.

A 3D sketch plane shall:

- be represented as an item within the 3D sketch;
- support entity creation;
- support On Plane relations;
- be selectable, editable, hidden, and shown;
- retain associative references where applicable.

### 5.5 Free-space entity input

For free-space geometry, the system shall:

- provide dynamic XYZ feedback;
- infer alignments to existing points and axes;
- permit dimensions and relations to define position;
- avoid ambiguous clicks by displaying the active plane or depth inference;
- allow entry of exact coordinates or vector components in the PropertyManager.

---

## 6. Entering, Editing, and Exiting Sketches

### 6.1 Edit commands

The user may enter edit mode by:

- double-clicking a sketch in the tree;
- right-clicking a sketch and selecting **Edit Sketch**;
- selecting a visible sketch in the graphics area and invoking Edit Sketch;
- editing a feature and choosing to edit its profile sketch;
- selecting an absorbed sketch under its feature.

Only one ordinary sketch edit session shall be active per document window.

### 6.2 Edit Sketch Plane

For eligible planar sketches, **Edit Sketch Plane** shall:

1. place the user in support-selection mode;
2. permit selection of another plane or planar face;
3. preserve sketch geometry in sketch coordinates;
4. recompute downstream features;
5. warn about dangling references, invalid external relations, or topology changes;
6. support cancel without modifying the support.

### 6.3 Exit behavior

The user may exit through:

- Exit Sketch command;
- confirmation-corner accept;
- right-click > Exit Sketch;
- selecting another feature command that automatically closes the sketch, where safe.

On exit:

- geometry is solved;
- errors are reported;
- the sketch rebuilds;
- pending feature workflows resume;
- the sketch remains visible or hidden according to consumption and visibility rules.

### 6.4 Cancel behavior

Canceling an entity command shall not necessarily exit the sketch.

- **Esc once:** cancel current chain/preview or clear current selection.
- **Esc again:** exit the current entity tool.
- The sketch remains active.
- Canceling the sketch edit shall revert edits only when an explicit transactional edit session supports rollback; otherwise Exit Sketch ends editing with the current changes.

### 6.5 Rename, delete, suppress

Tree actions shall include:

- Rename;
- Delete;
- Suppress / Unsuppress where supported;
- Hide / Show;
- Edit Sketch;
- Edit Sketch Plane;
- Parent/Child;
- List External References;
- Add to Folder;
- Save selection or create block where applicable.

Delete shall show downstream dependents and require confirmation if features will fail or be deleted.

---

## 7. Mouse Navigation

### 7.1 Three-button mouse behavior

The default navigation mapping shall be:

| Action | Input |
|---|---|
| Rotate model view | Drag middle mouse button |
| Rotate about selected pivot | Middle-click a vertex, edge, or face, then middle-drag |
| Pan in part/assembly | Ctrl + middle-drag |
| Pan in drawing | Middle-drag |
| Zoom in/out continuously | Shift + middle-drag |
| Wheel zoom | Roll mouse wheel |
| Zoom about cursor | Wheel zoom centers preferentially at pointer location |
| Context menu | Right-click |
| Mouse gestures | Right-drag from graphics area |
| Select | Left-click |
| Box select | Left-drag from empty graphics area |
| Deselect | Click empty area or press Esc, depending command state |

### 7.2 Sketch-specific rotation policy

While editing a 2D sketch:

- accidental model rotation should be harder than in ordinary model mode;
- middle-drag may rotate the view if enabled;
- a setting may lock view rotation while editing planar sketches;
- invoking Normal To shall restore the canonical planar view;
- panning and zooming shall remain active during entity commands.

While editing a 3D sketch:

- rotation is a primary operation and remains available by middle-drag;
- active command previews shall remain attached correctly during rotation;
- the current creation plane shall remain visibly indicated.

### 7.3 Mouse gestures

Right-drag shall open a radial gesture guide.

Requirements:

- configurable 2-, 3-, 4-, 8-, or 12-gesture layout as supported by the platform;
- separate context sets for part, assembly, drawing, and sketch;
- sketch defaults should prioritize common commands such as:
  - Line;
  - Circle;
  - Rectangle;
  - Smart Dimension;
  - Trim Entities;
  - Construction Geometry;
  - Normal To;
  - Exit Sketch;
- gesture activation must distinguish right-click from right-drag by distance/time threshold;
- gesture customization shall be available under Customize > Mouse Gestures.

### 7.4 Selection accelerator behavior

The UI shall support:

- double-click to edit relevant object;
- Ctrl+click to add/remove from selection;
- Shift+click where range or chain behavior is meaningful;
- selection filter toggle;
- Select Other for obscured geometry;
- magnified selection;
- selection breadcrumbs;
- context toolbar near selection.

---

## 8. Keyboard Navigation and Shortcuts

### 8.1 Required default navigation shortcuts

| Command | Default input |
|---|---|
| Zoom to Fit | F |
| View Orientation dialog | Spacebar |
| Normal To selected face/plane or active sketch | Ctrl+8 or N, depending configured shortcut set |
| Front | Ctrl+1 |
| Back | Ctrl+2 |
| Left | Ctrl+3 |
| Right | Ctrl+4 |
| Top | Ctrl+5 |
| Bottom | Ctrl+6 |
| Isometric | Ctrl+7 |
| Rotate view | Arrow keys |
| Rotate in larger increment | Shift+Arrow, where configured |
| Pan | Ctrl+Arrow |
| Previous View | Ctrl+Shift+Z or configured command |
| Rebuild | Ctrl+B |
| Force rebuild | Ctrl+Q |
| Save | Ctrl+S |
| Undo | Ctrl+Z |
| Redo | Ctrl+Y |
| Copy | Ctrl+C |
| Paste | Ctrl+V |
| Delete selected | Delete |
| Command search / shortcut bar | S |
| Cancel current operation | Esc |
| Cycle 3D sketch planes | Tab |

The implementation shall permit full shortcut customization. Default assignments may differ by installed profile, so the shortcut editor is the source of truth.

### 8.2 Shortcut bar

Pressing **S** shall open a pointer-local shortcut bar.

Requirements:

- separate customization by environment;
- sketch shortcut set;
- searchable commands;
- icons plus labels/tooltips;
- closes on selection, Esc, or click away;
- may include command search.

### 8.3 Numeric input during creation

During entity creation:

- dimensions may appear for length, angle, radius, width, or coordinates;
- the user may type a value without leaving the pointer workflow;
- Tab moves among active numeric fields;
- Enter accepts;
- units may be typed explicitly;
- expressions and global variables may be accepted where the dimension system supports them.

---

## 9. View Orientation and Sketch Plane Navigation

### 9.1 Normal To

The **Normal To** command shall:

- accept a selected plane, planar face, or sketch;
- orient the view perpendicular to the selected plane;
- center the selection or sketch where practical;
- flip 180 degrees on repeated invocation when the same planar target remains active;
- be available in view toolbar, context menu, keyboard shortcut, and command search.

### 9.2 Standard views

Standard views shall be tied to the document coordinate system, not to whichever sketch is active.

### 9.3 View cube/orientation dialog

The orientation UI shall permit:

- Front, Back, Left, Right, Top, Bottom, Isometric, Dimetric, Trimetric;
- saved custom views;
- update standard views;
- reset standard views;
- normal-to selection;
- view selector preview.

### 9.4 Sketch plane display

A setting shall control display of the active sketch plane as a shaded translucent plane.

Requirements:

- Tools > Options > System Options > Sketch equivalent;
- “Display plane when shaded” behavior;
- transparency control;
- performance fallback for lower-quality transparency;
- active plane distinguishable from inactive planes;
- optional grid clipped to the plane.

---

## 10. Sketch Entity Commands

### 10.1 Lines

Support:

- Line;
- Centerline;
- Midpoint Line;
- Infinite Length construction line where applicable.

Line command behavior:

- click-click chain creation;
- press Esc to end chain;
- drag-to-create optional behavior;
- automatic horizontal, vertical, coincident, tangent, perpendicular, collinear, and parallel inference;
- arc autotransition from endpoint by returning pointer to endpoint and moving tangentially, where enabled;
- dimension-on-input option.

### 10.2 Rectangles

Support:

- Corner Rectangle;
- Center Rectangle;
- 3 Point Corner Rectangle;
- 3 Point Center Rectangle;
- Parallelogram.

Requirements:

- optional construction centerlines;
- automatic horizontal/vertical relations for orthogonal rectangles;
- width/height/angle entry;
- center-point relation for centered rectangles.

### 10.3 Slots

Support:

- Straight Slot;
- Centerpoint Straight Slot;
- 3 Point Arc Slot;
- Centerpoint Arc Slot.

Parameters:

- centerline length or endpoint spacing;
- slot width;
- radius;
- angle;
- overall length where dimension standard supports it.

### 10.4 Circles

Support:

- Centerpoint Circle;
- Perimeter Circle;
- 3D Circle where supported.

Parameters:

- center;
- radius/diameter;
- normal or supporting plane in 3D.

### 10.5 Arcs

Support:

- Centerpoint Arc;
- Tangent Arc;
- 3 Point Arc.

Behavior:

- direction preview;
- tangent continuation;
- radius and angle inputs;
- automatic tangent relation where inferred.

### 10.6 Polygons

Support:

- regular polygon;
- number of sides;
- inscribed/circumscribed mode;
- center;
- construction circle;
- rotation;
- add dimensions.

### 10.7 Ellipse family

Support:

- Ellipse;
- Partial Ellipse;
- Parabola;
- Conic.

Parameters and relations shall follow the mathematical definition of each entity.

### 10.8 Splines

Support:

- Spline;
- Style Spline;
- Equation Driven Curve;
- spline-on-surface where supported;
- control polygon;
- tangent and curvature handles;
- degree/control-point editing;
- simplify spline;
- fit spline;
- curvature combs;
- minimum radius display.

### 10.9 Points

Support 2D and 3D points with:

- coordinate dimensions;
- coincident/on-entity relations;
- construction use;
- hole-position and pattern use.

### 10.10 Sketch text

Support:

- text string;
- font selection;
- document font;
- size, bold, italic;
- alignment;
- reverse/upside-down;
- text on curve;
- text position;
- construction geometry relationship;
- use as feature profile where contour validity allows.

### 10.11 Plane entity in 3D sketch

Support explicit creation and editing of 3D sketch planes as described in Section 5.

---

## 11. Creation Modes and Continuous Commands

### 11.1 Persistent command

Entity commands remain active after one entity is created unless:

- the command is inherently one-shot;
- Esc ends it;
- the user chooses another command;
- the command is not pinned and the environment is configured for single use.

### 11.2 Autotransitioning

Support line-to-arc and arc-to-line autotransition where appropriate.

The UI shall:

- show cursor badge;
- preview tangent arc;
- allow cancellation by moving back or pressing Esc;
- avoid applying unintended transition when pointer movement is ambiguous.

### 11.3 Construction geometry

The user may toggle geometry between normal and construction by:

- selecting entities and clicking Construction Geometry;
- enabling For Construction before creation;
- context menu;
- PropertyManager checkbox.

Construction entities:

- participate in relations and dimensions;
- do not form feature contours;
- display with a distinct line style;
- remain selectable and reusable.

---

## 12. Inferencing, Snaps, Grid, and Cursor Feedback

### 12.1 Automatic relations

The system shall infer and optionally create:

- Coincident;
- Horizontal;
- Vertical;
- Collinear;
- Parallel;
- Perpendicular;
- Tangent;
- Concentric;
- Midpoint;
- Equal;
- Symmetric;
- Pierce;
- On Edge;
- On Plane;
- On Surface;
- Intersection;
- Coradial;
- Fix;
- curvature-related relations where applicable.

### 12.2 Visual inference

Before click acceptance, the UI shall display:

- dashed inference line;
- geometric relation glyph;
- highlighted target;
- cursor icon;
- temporary dimension;
- snap point.

The user shall be able to disable automatic relations globally or selectively.

### 12.3 Sketch snaps

Support snaps to:

- endpoints;
- midpoints;
- centers;
- quadrants;
- intersections;
- nearest points;
- grid;
- model vertices;
- temporary axes and origins.

### 12.4 Grid

Grid settings shall include:

- enable/disable;
- major spacing;
- subdivisions;
- snap to grid;
- display only while sketching;
- align grid/origin;
- angle/orientation;
- unit-aware spacing.

### 12.5 Detach/override inference

Holding a configurable modifier shall temporarily suppress inferencing or detach from a snap candidate.

---

## 13. Relations and Constraints

### 13.1 Add Relations

When entities are selected, the Add Relations panel or context toolbar shall offer only geometrically valid relations.

Examples:

- two lines: parallel, perpendicular, collinear, equal;
- line and point: coincident, midpoint;
- two circles/arcs: concentric, equal, tangent, coradial where valid;
- point and curve: coincident/pierce;
- entity and plane/face in 3D: On Plane, On Surface.

### 13.2 Display/Delete Relations

The relation-management UI shall support:

- list all relations;
- filter by selected entities;
- filter dangling, overdefining, external, or in-context relations;
- identify each relation graphically;
- delete selected relation;
- replace relation where appropriate;
- suppress relation where supported;
- navigate to referenced geometry.

### 13.3 Relation glyph visibility

The user shall be able to:

- show all relation glyphs;
- hide relation glyphs;
- show only selected relations;
- show relation status on hover.

### 13.4 External relations

Relations to model edges, faces, other sketches, or assembly components shall record:

- referenced object;
- document/context;
- reference status;
- update behavior;
- lock/break options;
- warning if reference is out of context or broken.

---

## 14. Dimensions

### 14.1 Smart Dimension

Smart Dimension shall infer dimension type from selected geometry and pointer position.

Support:

- linear;
- horizontal;
- vertical;
- aligned;
- angular;
- radius;
- diameter;
- arc length;
- ordinate/baseline where available;
- path length;
- 3D sketch dimensions where geometrically valid.

### 14.2 Driving and driven dimensions

- Driving dimensions control geometry.
- Driven/reference dimensions report geometry.
- Creating a conflicting driving dimension shall offer:
  - make driven;
  - cancel;
  - diagnose conflict where available.

### 14.3 Dimension editing

Double-clicking a dimension shall open an edit control supporting:

- numeric value;
- units;
- equations;
- global variables;
- linked values;
- configurations;
- tolerance and precision where applicable.

### 14.4 Instant 2D / dynamic modification

Where enabled, selecting dimensions or geometry shall permit direct drag handles and immediate dimension entry without opening a separate dialog.

---

## 15. Sketch Definition and Status

### 15.1 Status categories

Each sketch shall report:

- **Under Defined**
- **Fully Defined**
- **Over Defined**
- **No Solution Found**
- **Invalid Solution Found**
- **Dangling**
- **External reference warning**
- **Rebuild error**

### 15.2 Default geometry colors

The platform shall use configurable status colors. SOLIDWORKS convention is generally:

- under-defined geometry: blue;
- fully-defined geometry: black;
- over-defined/conflicting geometry: red;
- selected geometry: highlighted;
- dangling/problem dimensions and relations: warning colors.

Colors must not be the only indication; icons, tooltips, and status text are required for accessibility.

### 15.3 Degrees of freedom

Dragging under-defined geometry shall reveal remaining degrees of freedom.

The system may display:

- translation handles;
- rotation indication;
- unconstrained points;
- solver diagnostics.

### 15.4 Fully Define Sketch

The command shall:

1. accept all entities or selected entities;
2. select reference origin/axes/geometry;
3. choose relation and dimension schemes;
4. preview generated constraints;
5. add dimensions and relations needed to fully define the sketch;
6. avoid duplicate or conflicting dimensions;
7. permit undo as one grouped operation.

### 15.5 SketchXpert / conflict diagnosis

For over-defined or unsolvable sketches, the diagnostic workflow shall:

- identify conflicting relations/dimensions;
- generate candidate solution sets;
- let the user inspect each set;
- suppress/delete the chosen conflicting items;
- preserve unaffected geometry.

---

## 16. Selection and Contours

### 16.1 Box selection direction

Match common CAD behavior:

- drag left-to-right: select entities entirely enclosed;
- drag right-to-left: select entities enclosed or crossed.

### 16.2 Selection filters

Support filters for:

- sketch entities;
- points;
- dimensions;
- relations;
- faces;
- edges;
- vertices;
- planes;
- axes;
- components.

A clear visible indicator shall show when filters are active.

### 16.3 Select chain / loop

Context selection shall support:

- Select Chain;
- Select Loop;
- Select Tangency;
- Select Closed Loop;
- contour selection.

### 16.4 Shaded sketch contours

When enabled:

- closed planar contours are shaded;
- nested contours are represented;
- clicking within a contour selects the contour region rather than all boundary entities;
- open contours remain unshaded;
- construction geometry does not create region boundaries.

### 16.5 Contour validity

The UI shall diagnose:

- open endpoints;
- overlapping entities;
- self-intersections;
- duplicate entities;
- zero-length entities;
- invalid contour nesting;
- nonplanar contour problems.

---

## 17. Modify and Transform Commands

### 17.1 Move Entities

Support:

- select entities;
- from/to point;
- XYZ displacement in 3D;
- keep relations where solvable;
- preserve or break external relations with warning;
- copy option where appropriate.

### 17.2 Copy Entities

Support:

- from/to point;
- multiple copies;
- copy dimensions and relations where valid;
- 2D and 3D modes;
- destination coordinate input.

### 17.3 Rotate Entities

Support:

- center of rotation;
- angle;
- copy mode;
- preserve relation behavior;
- 3D axis/plane logic for 3D sketches.

### 17.4 Scale Entities

Support:

- base point;
- scale factor;
- copy mode;
- dimensions behavior:
  - scale driving dimensions;
  - preserve values where possible;
  - warn about constrained geometry.

### 17.5 Stretch Entities

Support window/crossing selection and anchor behavior appropriate to planar sketch geometry.

### 17.6 Modify Sketch

Provide a sketch-level transform dialog for:

- translate;
- rotate;
- scale;
- mirror where applicable;
- moving the entire under-defined sketch relative to origin.

---

## 18. Trim, Extend, Split, and Repair

### 18.1 Trim Entities

Support modes:

- Power Trim;
- Corner;
- Trim Away Inside;
- Trim Away Outside;
- Trim to Closest.

Power Trim behavior:

- press/drag across entities;
- trim crossed segments;
- show red stroke and preview;
- extend or heal adjacent geometry where the mode specifies;
- preserve relations where possible.

### 18.2 Extend Entities

Extend selected line/arc/spline to the nearest valid intersecting entity.

### 18.3 Split Entities

Split an entity at:

- selected point;
- intersection;
- specified location.

Relations and dimensions shall be reassigned predictably.

### 18.4 Sketch Fillet

Support:

- radius;
- trim/no trim;
- multiple corners;
- constrained corners;
- 2D and eligible 3D geometry;
- tangent relations.

### 18.5 Sketch Chamfer

Support:

- angle-distance;
- distance-distance;
- equal distance;
- trim behavior;
- multiple corners.

### 18.6 Repair Sketch

Repair Sketch shall detect and guide correction of:

- gaps;
- overlaps;
- tiny entities;
- invalid intersections;
- multiple disjoint contours where prohibited;
- contour errors.

The UI shall zoom to each issue and permit next/previous navigation.

### 18.7 Check Sketch for Feature

A feature-specific checker shall validate a sketch for:

- extrude;
- revolve;
- sweep;
- loft;
- sheet-metal or other profile requirements.

---

## 19. Projection and Geometry-Reuse Commands

### 19.1 Convert Entities

Convert Entities shall project selected geometry into the active sketch.

Selectable sources:

- model edges;
- face boundaries;
- sketch entities;
- loops;
- silhouette edges where supported.

Behavior:

- creates projected sketch entities;
- adds On Edge or equivalent associative relations by default;
- may create fixed/nonassociative copies if explicitly requested;
- warns on unsupported/nonprojectable geometry;
- updates when source geometry changes unless reference is broken.

### 19.2 Offset Entities

Support:

- one or more selected sketch entities;
- model edges;
- face boundaries;
- chains;
- bidirectional offset;
- reverse direction;
- cap ends;
- make base construction;
- select chain;
- add dimensions;
- spline offset where valid.

### 19.3 Offset on Surface

Within a 3D sketch, support offsetting model edges or face boundaries on a surface.

Parameters:

- offset distance;
- reverse;
- supporting face/surface;
- chain selection;
- validity diagnostics where the offset self-intersects or leaves the surface.

### 19.4 Intersection Curve

Create sketch entities from intersection of:

- plane and face/body;
- face and face/body;
- sketch plane and model geometry;
- suitable surfaces.

Result belongs to active 2D or 3D sketch according to context.

### 19.5 Silhouette Entities

Project silhouette boundaries of selected bodies/faces relative to sketch direction where supported.

### 19.6 Face Curves

Generate UV-style curves on selected faces with directional controls and curve count.

### 19.7 Project Curve

Support sketch-on-sketch and sketch-on-face projection workflows to create model curves.

### 19.8 Composite Curve / 3D path reuse

Permit multiple connected edges, curves, or sketch entities to be treated as one selectable path without destroying source ownership.

---

## 20. Mirror and Pattern

### 20.1 Mirror Entities

Inputs:

- entities to mirror;
- centerline, line, or eligible linear reference;
- copy toggle;
- relation propagation.

Output shall preserve symmetry where possible.

### 20.2 Dynamic Mirror Entities

Workflow:

1. Select a sketch line/centerline as mirror axis.
2. Activate Dynamic Mirror.
3. Create new entities on one side.
4. Mirrored entities appear dynamically on the other side.
5. Symmetric relations are added.
6. Exit dynamic mirror without leaving sketch.

### 20.3 Linear Sketch Pattern

Support:

- entities to pattern;
- direction reference;
- spacing;
- count;
- second direction;
- angle where applicable;
- skip instances;
- dimension spacing;
- relation propagation.

### 20.4 Circular Sketch Pattern

Support:

- entities;
- center;
- total angle;
- equal spacing;
- instance count;
- skip instances;
- rotate instances;
- dimension controls.

---

## 21. 3D Sketch-Specific Relations and Commands

### 21.1 Relations

3D sketches shall support relations including:

- Along X, Along Y, Along Z;
- On Plane;
- On Surface;
- Pierce;
- Coincident;
- Parallel;
- Perpendicular;
- Tangent;
- Equal;
- Collinear;
- Fix;
- intersection-related constraints.

### 21.2 Triad editing

Selected 3D sketch geometry may expose a triad for:

- translation along axes;
- planar translation;
- rotation about axes;
- numeric entry;
- local/global coordinate selection.

### 21.3 3D sketch dimensions

Support:

- true length;
- projected distances;
- XYZ coordinate dimensions;
- angles between lines/planes;
- radius/diameter;
- path dimensions where valid.

The UI must clearly distinguish a true 3D length from a projected planar dimension.

### 21.4 Curves on faces and surfaces

3D sketch workflows shall support geometry constrained to nonplanar geometry without pretending it is a planar 2D sketch.

---

## 22. Showing and Hiding Sketches

### 22.1 Tree commands

Every sketch row shall provide:

- **Show**
- **Hide**
- optional **Auto** visibility state
- Isolate/Show with dependencies where applicable.

A hidden sketch remains in the model and continues to drive downstream features.

### 22.2 Visibility icons

The tree shall visually distinguish:

- shown sketch;
- hidden sketch;
- absorbed sketch;
- suppressed sketch;
- sketch hidden by parent display state;
- sketch whose owning component is hidden.

### 22.3 Global Hide/Show Items

The heads-up view toolbar shall include a sketch visibility control that can globally show or hide sketches.

Global hide/show shall not overwrite individual visibility metadata unless explicitly requested; it acts as a display filter.

### 22.4 Hide All Types

A display command may hide/show broad reference categories:

- sketches;
- planes;
- axes;
- origins;
- coordinate systems;
- points;
- curves;
- temporary axes.

### 22.5 Showing absorbed sketches

If a sketch is absorbed beneath a feature:

- expand the feature in the tree;
- right-click the sketch;
- select Show;
- the sketch becomes visible even though the feature consumes it.

### 22.6 Graphics-area selection of visible sketches

Visible sketch entities shall be selectable as a sketch object or as individual entities depending selection mode and edit state.

### 22.7 Drawing visibility

In drawings:

- model sketches may be shown or hidden per drawing view;
- the sketch may need to be shown in the model and/or selected under the view, depending implementation;
- right-clicking a sketch in the drawing FeatureManager shall offer Show/Hide;
- sketch visibility shall respect view scale, orientation, and hidden-line display.

### 22.8 Plane visibility

Default and reference planes shall have independent Show/Hide controls plus a global primary-plane visibility command.

### 22.9 Visibility persistence

Visibility shall persist in:

- document save;
- configuration/display state where supported;
- drawing-view-specific state;
- collaboration revisions.

---

## 23. Sharing a Sketch Between Features

### 23.1 Shared sketch definition

A shared sketch is one sketch consumed by more than one downstream feature.

Required behavior:

- the first feature may absorb the sketch in the tree;
- when another feature uses the same sketch, the sketch becomes shared;
- shared status is shown by an altered sketch icon;
- editing the sketch updates all dependent features;
- feature rebuild order and dependency graph remain explicit.

### 23.2 Selecting a sketch for feature reuse

The user may:

1. select the sketch in the tree;
2. invoke a compatible feature;
3. select one or more contours;
4. create the feature without duplicating the sketch.

Alternatively, the user may show the sketch and select its contours in the graphics area.

### 23.3 Contour sharing

A single sketch containing multiple closed contours may drive:

- multiple features using different Selected Contours;
- one feature using several contours;
- later features reusing unconsumed or already consumed contours.

The system shall record contour references robustly and warn when topology changes invalidate contour IDs.

### 23.4 Shared-sketch edit warning

When editing a shared sketch, the UI shall show:

- dependent feature count;
- affected features;
- warning that changes may alter multiple features;
- Parent/Child navigation.

### 23.5 Recommended implementation rule

TurboForge shall treat sketch sharing as a first-class dependency graph, not as duplicated geometry. Features reference sketch IDs plus stable contour/entity IDs.

---

## 24. Derived Sketches

### 24.1 Creation

Typical workflow:

1. Select a source sketch.
2. Ctrl-select a destination plane or planar face.
3. Invoke Insert > Derived Sketch.
4. A dependent sketch appears on the selected support.
5. Enter derived-sketch edit/positioning mode.

### 24.2 Behavior

A derived sketch shall:

- inherit source geometry;
- maintain source link;
- update after source edits;
- be positionable/orientable according to allowed transform behavior;
- prevent direct editing of inherited geometry;
- expose the source sketch in dependency information;
- allow breaking the derivation only through an explicit irreversible command.

### 24.3 Use cases

- repeated profiles on parallel or angled planes;
- loft sections;
- mirrored/offset profile reuse;
- master-sketch architecture.

---

## 25. Copying and Pasting Sketches

### 25.1 Whole-sketch copy

The user may:

- select a sketch in the tree;
- Ctrl+C;
- select a target plane, face, part, or document;
- Ctrl+V.

Expected behavior:

- create a new independent sketch;
- preserve internal geometry, dimensions, and relations where possible;
- remap external references only when valid;
- report dangling relations;
- prompt for placement if destination transform is ambiguous.

### 25.2 Entity copy within sketches

Selected entities may be copied using:

- Ctrl+C / Ctrl+V;
- Copy Entities;
- drag with modifier where configured.

Paste shall attach a movable preview to the cursor or use an insertion point.

### 25.3 Copy between documents

Cross-document paste shall:

- copy native geometry;
- avoid silently retaining invalid document references;
- optionally create external references only by explicit choice;
- preserve units by converting values;
- report unsupported entities.

---

## 26. Sketch Blocks and Reusable Sketch Content

### 26.1 Make Block

The user may select entities and create a block.

Block definition shall retain:

- geometry;
- dimensions;
- internal relations;
- insertion point;
- external connection points;
- name;
- description;
- optional attributes/metadata.

### 26.2 Insert Block

The user may:

- browse saved block definitions;
- choose insertion point;
- set scale;
- set rotation;
- place multiple instances;
- link to file definition or embed a copy.

### 26.3 Edit Block

Editing a linked definition shall update instances according to link policy.

### 26.4 Explode Block

Explode converts an instance to ordinary sketch entities while preserving geometry and as many dimensions/relations as possible.

### 26.5 Save Block

Blocks may be saved as reusable library files.

---

## 27. “Sharing” Across Users and Collaboration

SOLIDWORKS sketch geometry is normally shared through the owning part, assembly, drawing, block, or library file rather than as a live multi-user sketch object.

TurboForge shall support:

### 27.1 File/revision sharing

- share the owning model/document;
- revision history;
- permissions;
- check-in/check-out or branch/merge policy;
- read-only access;
- comments and review markup;
- audit trail.

### 27.2 Concurrent editing policy

At minimum:

- prevent two users from unknowingly committing conflicting edits to the same sketch;
- show active editor;
- allow read-only viewing during edit;
- support optimistic merge only at entity/relation level with clear conflict UI;
- never silently choose between conflicting dimensions or relations.

### 27.3 Sketch package export

Support export of sketch data as appropriate:

- native project format;
- sketch block/library format;
- DXF/DWG for planar geometry;
- SVG/PDF for communication;
- STEP-derived curve representation where appropriate;
- JSON/open graph representation for TurboForge interoperability.

### 27.4 External references

When a sketch references another file/component:

- show source;
- show resolved/unresolved/out-of-context status;
- permit lock, unlock, break, and replace;
- include references in package sharing;
- warn before sending a document without required references.

---

## 28. Sketch Pictures and Underlays

Support inserting an image into a 2D sketch.

Requirements:

- file selection;
- position;
- width/height;
- lock aspect ratio;
- rotation;
- transparency;
- scale calibration using known distance;
- flip;
- suppress/hide;
- trace assistance;
- image stored embedded or linked by explicit choice.

A sketch picture does not create feature geometry until traced or otherwise converted.

---

## 29. Context Menus and Mini Toolbars

### 29.1 Empty sketch-area right-click

Offer relevant commands such as:

- Select;
- recent sketch entities;
- Smart Dimension;
- Display/Delete Relations;
- Sketch settings;
- Exit Sketch;
- Zoom/Pan/Rotate;
- View Orientation.

### 29.2 Entity right-click

Offer:

- endpoint/entity properties;
- construction toggle;
- delete;
- select chain;
- add relation;
- make block;
- copy/move/rotate;
- trim/extend/split;
- fix/unfix;
- zoom to selection.

### 29.3 Sketch object right-click

Offer:

- Edit Sketch;
- Edit Sketch Plane;
- Show/Hide;
- Suppress;
- Rename;
- Delete;
- Parent/Child;
- External References;
- Save as Block or export where relevant;
- Feature Properties.

Shortcut menus shall be customizable and provide a “Show All” path for hidden commands.

---

## 30. Sketch Options

The options system shall include controls equivalent to:

- automatic relations;
- snap behavior;
- inferencing;
- display relation glyphs;
- shaded sketch contours;
- display active plane when shaded;
- auto-rotate view normal to sketch plane;
- use fully defined sketches;
- dimension-on-create;
- over-defining dimension prompt;
- drag under-defined entities;
- no-solve move;
- sketch entity line thickness;
- virtual sharps;
- spline handles and curvature;
- grid/snap;
- sketch picture quality;
- confirmation corner;
- selection of hidden entities;
- reverse mouse wheel zoom direction;
- mouse speed/rotation increments;
- shortcut and gesture customization.

Settings shall have:

- system/user scope;
- document-template scope where appropriate;
- import/export;
- reset to defaults.

---

## 31. Performance and Solver Requirements

### 31.1 Interactive target

During normal sketch creation:

- pointer preview should update at interactive frame rate;
- simple relation solving should appear immediate;
- view navigation shall remain responsive during commands;
- large sketch degradation shall be reported.

### 31.2 Sketch complexity warning

The system should identify expensive conditions such as:

- excessive spline control points;
- thousands of relations;
- deeply chained external references;
- repeated offset geometry;
- redundant constraints;
- imported DXF fragmentation.

### 31.3 No Solve Move

A No Solve Move mode may permit repositioning geometry without continuously solving all relations, followed by a controlled solve/rebuild.

### 31.4 Deterministic solver behavior

The solver shall:

- produce repeatable results;
- preserve user intent;
- avoid arbitrary flips where multiple solutions exist;
- provide alternate-solution controls for dimensions;
- log unsolvable constraints.

---

## 32. Error and Warning States

Required errors/warnings include:

- invalid sketch plane;
- unsupported nonplanar 2D support;
- dangling relation;
- missing external reference;
- over-defined sketch;
- no solution;
- self-intersecting profile;
- open contour for closed-profile feature;
- multiple contours where feature disallows them;
- zero-thickness feature risk;
- copied sketch with unresolved references;
- shared sketch edit affects multiple features;
- derived sketch source missing;
- block definition unavailable;
- 3D sketch entity lacks plane/depth definition;
- pattern or offset self-intersection;
- deleted geometry has downstream dependents.

Each message shall contain:

- what failed;
- affected objects;
- likely cause;
- direct action buttons;
- ability to zoom/select the problem.

---

## 33. Minimum Command Inventory

The sketch environment should expose, at minimum:

### Create
- Sketch
- 3D Sketch
- Plane in 3D Sketch
- Line
- Centerline
- Midpoint Line
- Rectangle variants
- Slot variants
- Circle variants
- Arc variants
- Polygon
- Ellipse
- Partial Ellipse
- Parabola
- Conic
- Spline
- Style Spline
- Equation Driven Curve
- Point
- Sketch Text
- Sketch Picture

### Constrain and dimension
- Smart Dimension
- Add Relations
- Display/Delete Relations
- Fully Define Sketch
- Fix/Unfix
- Horizontal/Vertical and other direct relations

### Reuse/project
- Convert Entities
- Offset Entities
- Offset on Surface
- Intersection Curve
- Silhouette Entities
- Face Curves
- Derived Sketch
- Make Block
- Insert Block

### Modify
- Trim Entities
- Extend Entities
- Split Entities
- Sketch Fillet
- Sketch Chamfer
- Mirror Entities
- Dynamic Mirror Entities
- Linear Sketch Pattern
- Circular Sketch Pattern
- Move Entities
- Copy Entities
- Rotate Entities
- Scale Entities
- Stretch Entities
- Modify Sketch
- Replace Entity
- Construction Geometry

### Diagnose
- Repair Sketch
- Check Sketch for Feature
- SketchXpert
- Parent/Child
- External References
- What’s Wrong / rebuild diagnostics

### Display/navigation
- Normal To
- Zoom to Fit
- Zoom to Area
- Previous View
- View Orientation
- Hide/Show Sketch
- Hide/Show Planes
- Global Hide/Show Items
- Grid/Snap
- Shaded Sketch Contours

---

## 34. Recommended TurboForge Enhancements Beyond Parity

These additions preserve SOLIDWORKS-compatible mental models while making the system AI-native:

1. **Command palette with natural-language search**
   - “Make these two arcs tangent.”
   - “Fully constrain this profile around the origin.”
   - “Project the outside edge of this face.”

2. **Explainable relation solver**
   - Show why geometry moved.
   - Show which dimension controls each degree of freedom.
   - Show dependency path.

3. **Open sketch serialization**
   - Entities, dimensions, relations, references, and history stored in readable JSON.

4. **Semantic sketch naming**
   - “Pump baseplate mounting pattern,” not “Sketch27.”

5. **Design-intent annotations**
   - Allow user to mark entities as clearance, bolt circle, flow path, envelope, centerline, keep-out, or interface.

6. **AI constraint assistant**
   - Recommend, but do not silently add, constraints needed to remove remaining degrees of freedom.

7. **Entity-stable version diff**
   - Added, removed, moved, redimensioned, or re-referenced entities.
   - Show downstream effect before merge.

8. **Collaborative review**
   - Comments anchored to entity IDs.
   - Proposed edits.
   - Approval gates.
   - Change-control record.

9. **Sketch-to-deliverable lineage**
   - Every feature, drawing dimension, BOM impact, and manufacturing instruction traceable to sketch entities and design intent.

10. **No proprietary lock-in**
    - Export full-fidelity sketch definitions in an open schema.

---

## 35. Acceptance Criteria

A sketch implementation is acceptable when a trained SOLIDWORKS user can, without retraining:

1. create a part and choose Front, Top, Right, reference plane, or planar face;
2. enter and exit sketches using familiar command, tree, and confirmation-corner patterns;
3. pan, zoom, rotate, orient Normal To, and invoke standard views with mouse and keyboard;
4. create all common line, rectangle, slot, circle, arc, polygon, spline, point, and text entities;
5. use inferencing, snaps, relations, dimensions, construction geometry, and solver status;
6. fully define a sketch and diagnose over-definition;
7. trim, extend, split, fillet, chamfer, mirror, pattern, offset, convert, and transform geometry;
8. create and navigate a 3D sketch using plane cycling and explicit sketch planes;
9. show or hide sketches from the navigation tree and global display controls;
10. reuse one sketch in multiple features;
11. create a derived sketch and observe source-driven updates;
12. copy/paste sketches and entities;
13. create, insert, edit, and explode sketch blocks;
14. identify external, dangling, shared, and derived references;
15. export or share the sketch with its owning model and preserve audit history.

---

## 36. Primary Reference Basis

This specification is grounded principally in the SOLIDWORKS Design Help topics for:

- Sketch;
- Where to Start a Sketch;
- Sketch Toolbar;
- Sketch Tools;
- Sketch Options;
- 3D Sketch Plane PropertyManager;
- Middle Mouse Button Functions;
- Viewing Models and Making Selections;
- Hiding and Showing Sketches;
- Derived Sketches;
- Sharing Sketches;
- Sketch Geometry Status;
- Mirror Entities;
- Offset on Surface;
- Intersection Curves;
- FeatureManager Design Tree Conventions;
- Shortcut Menus;
- keyboard shortcuts and command customization.

Behavior can vary by SOLIDWORKS release, service pack, installed add-ins, document type, and user-customized shortcuts. Shortcut labels and icon placement should therefore be configurable even when the underlying interaction model remains stable.
