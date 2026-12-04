/* ===========================================================================
 * Quiz bank - questions tagged with the exam topic areas. The mix in a quiz
 * or exam follows the blueprint weights (Composition 23% and so on).
 * Facts checked (LIVERPS = 7 arcs).
 * ======================================================================== */
import type { ExamTopic } from "../core/types.ts";
import { EXAM_WEIGHTS } from "../core/types.ts";
import { shuffle } from "../core/shuffle.ts";

export interface Question {
  id: string;
  topic: ExamTopic;
  /** recall = a fact; scenario = reasoning; code = reading pxr code. */
  kind: "recall" | "scenario" | "code";
  /** Chapter for the "Chapter N →" link. */
  layerIndex?: number;
  q: string;
  /** pxr (Python) snippet shown above the question. */
  code?: string;
  options: string[];
  /** Indices of the right options. One = single choice; more = "choose N" (all needed). */
  answer: number[];
  explanation: string;
}

let qid = 0;
const q = (
  topic: ExamTopic,
  layerIndex: number,
  question: string,
  options: string[],
  answer: number,
  explanation: string,
): Question => ({
  id: `q${qid++}`,
  topic,
  kind: "recall",
  layerIndex,
  q: question,
  options,
  answer: [answer],
  explanation,
});

/** A scenario question (reasoning, not recall). */
const qs = (
  topic: ExamTopic,
  layerIndex: number,
  question: string,
  options: string[],
  answer: number,
  explanation: string,
): Question => ({
  id: `q${qid++}`,
  topic,
  kind: "scenario",
  layerIndex,
  q: question,
  options,
  answer: [answer],
  explanation,
});

/** A pxr code-reading question (snippet + "what does it do / return"). */
const qc = (
  topic: ExamTopic,
  layerIndex: number,
  code: string,
  question: string,
  options: string[],
  answer: number,
  explanation: string,
): Question => ({
  id: `q${qid++}`,
  topic,
  kind: "code",
  layerIndex,
  q: question,
  code,
  options,
  answer: [answer],
  explanation,
});

/** A multiple-response question: "choose N", where N = answers.length (all needed for a point). */
const qm = (
  topic: ExamTopic,
  layerIndex: number,
  kind: Question["kind"],
  question: string,
  options: string[],
  answers: number[],
  explanation: string,
  code?: string,
): Question => ({
  id: `q${qid++}`,
  topic,
  kind,
  layerIndex,
  q: question,
  code,
  options,
  answer: answers,
  explanation,
});

/** True when the question asks for more than one option. */
export const isMulti = (qq: Question) => qq.answer.length > 1;

/** All-or-nothing: the picked set must equal the right set. */
export function isRight(qq: Question, picked: readonly number[] | null): boolean {
  if (!picked || picked.length !== qq.answer.length) return false;
  return qq.answer.every((a) => picked.includes(a));
}

/** A copy with shuffled options; `answer` still points to the right ones. */
export function shuffleQuestion(qq: Question): Question {
  const order = shuffle(qq.options.map((_, i) => i));
  return { ...qq, options: order.map((i) => qq.options[i]), answer: qq.answer.map((a) => order.indexOf(a)) };
}

export const QUIZ_BANK: Question[] = [
  /* ---------------- Composition (23%) ---------------- */
  q("Composition", 3, "The correct LIVERPS order, from the strongest?",
    ["Local > Inherits > Variants > rElocates > References > Payloads > Specializes",
     "Local > References > Inherits > Variants > rElocates > Payloads > Specializes",
     "Local > Variants > Inherits > rElocates > References > Specializes > Payloads"],
    0, "L-I-V-E-R-P-S. Local is the strongest, Specializes the weakest."),
  q("Composition", 3, "What does the 'E' in LIVERPS stand for?",
    ["Nothing - the letter is there only for pronunciation", "rElocates - a namespace arc (moving prims)", "Encapsulation"],
    1, "OpenUSD added the Relocates arc; the old LIVRPS (6 arcs) is out of date."),
  q("Composition", 3, "Which arc is the weakest?",
    ["Specializes", "References", "Payloads (deferred)"],
    0, "Specializes is a deliberate fallback - everything else can override it."),
  q("Composition", 3, "Which arc is the strongest?",
    ["Local (the layer stack)", "Inherits (broadcast from a class)", "References"],
    0, "Local - the opinions from the root layer and its sublayers."),
  q("Composition", 3, "How does a payload differ from a reference?",
    ["A payload is stronger than a reference in LIVERPS", "A payload can be deferred (load/unload) and is weaker", "A payload works only for geometry, not for lights"],
    1, "Payload = a reference that you can load/unload for performance."),
  q("Composition", 3, "Inherits vs Specializes - the difference?",
    ["Identical - they differ only in the name in the file", "Inherits beats a reference, specializes gives way to it", "Specializes is stronger, because it is higher in the file"],
    1, "Inherits broadcasts and wins; Specializes is a base that gives way to everything."),
  q("Composition", 3, "The specifier 'over' with no 'def' below it…",
    ["creates a renderable prim, only without a type", "adds opinions, but the prim itself is not defined", "is a syntax error - over needs a def in this file"],
    1, "over adds opinions; without a def the prim is not defined or rendered."),
  q("Composition", 3, "The specifier 'class' is…",
    ["rendered by default like any def", "skipped in the default traversal", "the strongest arc in its layer"],
    1, "class is an abstract template, skipped in the default traversal."),
  q("Composition", 3, "Value resolution for the default value of an attribute picks…",
    ["the average of all opinions about this attribute", "the strongest opinion by LIVERPS", "the opinion written last in the file"],
    1, "The strongest opinion wins - the first arc with an opinion in LIVERPS order."),
  q("Composition", 3, "A stronger layer has no opinion, a weaker one has. Which one wins?",
    ["The stronger one (no value)", "The weaker one - because it has an opinion", "An error"],
    1, "The scan goes down until it finds an opinion; an empty layer is skipped."),
  q("Composition", 3, "In the subLayers list, an earlier layer is…",
    ["weaker", "stronger", "ignored"],
    1, "Earlier in the subLayers list = higher in the stack = stronger."),
  q("Composition", 3, "The default prim of a layer is used when…",
    ["always, every time the layer opens", "you reference the file with no prim path", "a prim in the layer is inactive"],
    1, "defaultPrim points to the target prim for a reference with no path."),
  q("Composition", 3, "A variant selection is…",
    ["read-only metadata after publishing", "an opinion that composes like others (Variants)", "a setting outside the composition system"],
    1, "A variant selection is itself an opinion and composes like the others."),
  q("Composition", 3, "LIVERPS inside a reference…",
    ["does not apply - a reference has a flat list of opinions", "applies recursively, in every arc", "works in reverse"],
    1, "Composition is recursive - inside a reference, Local rules again."),
  q("Composition", 3, "Relocates (E) is used to…",
    ["change an attribute value in a prim from a reference", "change the path of a prim from a reference or payload", "defer loading a payload"],
    1, "Relocates is a namespace arc - it repaths a prim without editing the source."),

  /* ---------------- Data Exchange (15%) ---------------- */
  q("Data Exchange", 6, "The first stage of a converter to USD is usually…",
    ["validation - you check the source first", "data extraction from the source", "flatten"],
    1, "First extraction, then transformation to USD schemas, and validation."),
  q("Data Exchange", 6, "Flatten…",
    ["removes all default values from a layer", "collapses the composition into one layer", "compresses textures and geometry into a crate"],
    1, "Flatten collapses the result of composition; the visible values stay, the arcs and unselected variants disappear."),
  q("Data Exchange", 6, ".usdz is…",
    ["a binary scene file, the same as .usdc", "a package (archive) with the .usd and its dependencies", "a text scene file with embedded textures"],
    1, ".usdz packs an asset and its dependencies for distribution."),
  q("Data Exchange", 6, ".usdc is…",
    ["a binary crate (fast to write)", "a package with textures and layers", "an alias of .usda"],
    0, ".usdc = binary crate; .usda = text; .usdz = package."),
  q("Data Exchange", 6, "You map extracted materials mainly to…",
    ["UsdGeom (Mesh, GeomSubset, Xform)", "UsdShade (Material, Shader)", "UsdLux"],
    1, "Materials and shaders are the UsdShade domain."),
  q("Data Exchange", 6, "Export hooks are…",
    ["errors reported by the exporter", "extension points in the export", "a kind for exported assets"],
    1, "Hooks let you plug your own logic into an export or conversion."),
  q("Data Exchange", 6, "The tool for validating a USD asset is…",
    ["usdview", "usdchecker", "usdresolve"],
    1, "usdchecker checks the compliance and correctness of an asset before publishing."),
  q("Data Exchange", 6, ".usda and .usdc for the same data…",
    ["differ in values (the crate rounds them)", "are the same content, a different encoding", "are incompatible between USD versions"],
    1, "They are two serialization formats of the same scene - a round-trip keeps the data."),
  q("Data Exchange", 6, "A custom importer should…",
    ["edit the binary crate byte by byte", "map the source to USD prims and schemas", "copy the source files next to the scene"],
    1, "An importer maps the source data to the USD model (prims, attributes, schemas)."),
  q("Data Exchange", 6, "usdcat is used to…",
    ["validate an asset before publishing", "print or convert a layer", "preview a scene in a Hydra window"],
    1, "usdcat prints a layer as text - useful for inspection and conversion."),

  /* ---------------- Pipeline Development (14%) ---------------- */
  q("Pipeline Development", 4, "Workstreams are…",
    ["color variants of one asset", "layers per department combined with sublayers", "a kind of payload loaded separately"],
    1, "Each department works in its own layer - non-destructively."),
  q("Pipeline Development", 4, "An asset interface is…",
    ["a binary file with the asset geometry", "the public contract of an asset (names, defaultPrim)", "the list of materials used in the asset"],
    1, "It is the stable API of an asset that the pipeline relies on."),
  q("Pipeline Development", 4, "To remove the dependencies of an asset (for example for publishing) you use…",
    ["flatten (flattening the scene)", "deactivating prims with arcs", "a variant fallback"],
    0, "Flatten collapses the composition and removes external arcs and dependencies."),
  q("Pipeline Development", 4, "In a pipeline, a payload is mainly used to…",
    ["change the prim type at load time", "defer heavy content", "bind a material to geometry"],
    1, "A payload gives you control over loading large scenes."),
  q("Pipeline Development", 4, "The asset resolver is responsible for…",
    ["rendering the scene in Hydra", "turning asset paths into locations", "combining values from many layers"],
    1, "ArResolver maps asset paths (@...@) to real resources."),
  q("Pipeline Development", 4, "Non-destructive editing in USD rests on…",
    ["overwriting the source files of an asset", "layers and composition (overrides)", "copying assets"],
    1, "You make an override in your own layer; the source stays untouched."),
  q("Pipeline Development", 4, "For an asset to be recognized as a model, you set…",
    ["instanceable = true on the root", "kind (component, assembly...)", "active = false"],
    1, "Kind classifies a prim in the model hierarchy."),
  q("Pipeline Development", 4, "Reference vs payload when you build a library of reusable assets…",
    ["always a payload, because it is lighter", "a reference; a payload only for deferring", "no difference, both arcs work the same"],
    1, "A reference composes content; a payload adds the ability to defer it."),
  q("Pipeline Development", 4, "Asset versioning in a pipeline is best supported by…",
    ["one huge .usdc file per project", "modular assets and an asset resolver", "flattening the scene after every change"],
    1, "Modularity + a resolver let you swap versions without breaking the scene."),

  /* ---------------- Data Modeling (13%) ---------------- */
  q("Data Modeling", 1, "Which property points to other paths instead of carrying a value?",
    ["An attribute of type asset", "A relationship", "A primvar"],
    1, "A relationship holds targets; an attribute carries a typed value."),
  q("Data Modeling", 1, "What separates the property part in the path /World/Cube.size?",
    ["a slash /", "a dot .", "a colon :"],
    1, "The dot separates the property from the prim path."),
  q("Data Modeling", 1, "When an attribute has no timeSamples, the stage returns…",
    ["an error - no value in time", "the default value (with no time)", "zero"],
    1, "With no samples the default applies, whatever the timeCode."),
  q("Data Modeling", 1, "How many types (typeName) does a prim with a typed schema have?",
    ["many - one per schema", "exactly one typeName", "zero"],
    1, "Typed (IsA) = one typeName; you add API schemas on top."),
  q("Data Modeling", 1, "Which one is a valid USD value type?",
    ["vector6d", "matrix4d", "float9"],
    1, "matrix4d, token, float3, color3f are typical USD types."),
  q("Data Modeling", 1, "Primvars have the prefix…",
    ["attrs:", "primvars:", "geomvars:"],
    1, "For example primvars:displayColor - interpolated over the geometry; only constant primvars are inherited down."),
  q("Data Modeling", 2, "Which one is NOT a typical prim metadata key?",
    ["kind", "instanceable", "intensity"],
    2, "intensity is a light attribute, not metadata. kind/active/defaultPrim are metadata."),
  q("Data Modeling", 0, "A stage is…",
    ["the raw Sdf file on disk", "the composed view (Usd)", "a binary format for saving a scene"],
    1, "Stage = the Usd view after composing all layers and arcs."),

  /* ---------------- Debugging (11%) ---------------- */
  q("Debugging", 7, "A prim does not appear on the stage. The least likely cause?",
    ["active = false in a stronger layer", "specifier = class", "it has a lot of properties"],
    2, "The number of properties does not hide a prim; these do: active=false, class, an over with no def."),
  q("Debugging", 7, "The main tool for stage introspection is…",
    ["usdview", "usdzip", "flatten"],
    0, "usdview shows the hierarchy, properties, composition and a preview."),
  q("Debugging", 7, "Debugging a 'wrong' attribute value in practice means…",
    ["changing the attribute type to the right one", "tracing value resolution (LIVERPS)", "removing layers until the value comes back"],
    1, "You find the strongest opinion and its source."),
  q("Debugging", 7, "You address the slow loading of a huge scene with…",
    ["flattening the whole scene before opening it", "payloads + instancing + activation", "more sublayers instead of references"],
    1, "Payloads (load on demand) and instancing reduce the cost."),
  q("Debugging", 7, "active = false on a prim…",
    ["deletes it from the file together with its children", "cuts its children out of the composition", "changes its kind to subcomponent"],
    1, "Deactivation is an opinion (the active metadata). The prim stays on the stage as an empty shell (IsActive = False), its children are not composed, and Traverse skips it."),
  q("Debugging", 7, "An attribute has an unexpected value from another file. You look for…",
    ["the weakest opinion about the attribute", "the strongest opinion and its layer", "the last timeSample in time"],
    1, "The strongest opinion wins - that is where the value comes from."),
  q("Debugging", 7, "After flatten, the scene…",
    ["loses its values, only the prims stay", "has one layer with no arcs and no dependencies", "cannot be opened again"],
    1, "Flatten can help in debugging - you see the result without the composition."),

  /* ---------------- Content Aggregation (10%) ---------------- */
  q("Content Aggregation", 4, "What can a prim with kind = component contain?",
    ["other components as parts", "only subcomponents, no models", "an assembly"],
    1, "A component is a leaf of the model hierarchy."),
  q("Content Aggregation", 5, "How do you override a property of a single native instance?",
    ["by editing a prim inside the prototype", "on the instance root, or by de-instancing", "you cannot, instances are frozen"],
    1, "The inside of a prototype is read-only."),
  q("Content Aggregation", 5, "A PointInstancer is described by the arrays…",
    ["points, faceVertexCounts, faceVertexIndices", "protoIndices, positions, orientations, scales", "positions, normals, widths, primvars:st"],
    1, "A vectorized format that maps points to prototypes."),
  q("Content Aggregation", 5, "De-instancing is…",
    ["removing a prototype from the stage", "instanceable = false on an instance", "turning an instance into a payload"],
    1, "It detaches an instance from the prototype and makes it a plain subtree."),
  q("Content Aggregation", 4, "Which kinds are 'models'?",
    ["component, group, assembly", "component and subcomponent", "everything with kind metadata"],
    0, "group/assembly/component are models; a subcomponent is not a model."),
  q("Content Aggregation", 4, "A component brings in a published model by a reference. Which kind must you override the kind of that model to?",
    ["assembly", "subcomponent", "component - no change"],
    1, "A model under a component quietly stops being a model. The convention: you override its kind to subcomponent - it does not change by itself."),
  q("Content Aggregation", 5, "Native instancing needs the prim to be…",
    ["active = false on the sub-prims", "instanceable = true with an arc", "kind = component in the asset"],
    1, "instanceable + composed content → a shared prototype."),

  /* ---------------- Visualization (8%) ---------------- */
  q("Visualization", 2, "Geometry and transforms are the domain of…",
    ["UsdGeom", "UsdShade", "UsdLux"],
    0, "UsdGeom: Mesh, Xform, Camera, PointInstancer."),
  q("Visualization", 2, "Materials and shaders are the domain of…",
    ["UsdGeom", "UsdShade", "UsdLux"],
    1, "UsdShade: Material, Shader, NodeGraph."),
  q("Visualization", 2, "Lights are the domain of…",
    ["UsdGeom", "UsdShade", "UsdLux"],
    2, "UsdLux: SphereLight, DistantLight, DomeLight, RectLight."),
  q("Visualization", 2, "Which properties belong to a Mesh?",
    ["points, faceVertexCounts, faceVertexIndices", "inputs:intensity, inputs:radius, inputs:color", "material:binding, xformOpOrder"],
    0, "A Mesh is defined by arrays of points and topology."),
  q("Visualization", 2, "In USD, a Camera is a type from the domain…",
    ["UsdGeom", "UsdLux", "UsdShade"],
    0, "UsdGeomCamera - cameras are in UsdGeom."),
  q("Visualization", 2, "How do shaders connect into a material network?",
    ["Through the order of shaders in the file", "Through connections (.connect)", "Through the material:binding relationship"],
    1, "UsdShade is a network: inputs and outputs joined by connections; a Material has outputs:surface and so on."),
  q("Visualization", 2, "An environment light (HDRI / surroundings) is a…",
    ["SphereLight", "DomeLight", "DistantLight"],
    1, "DomeLight = lighting from an environment map. DistantLight = the sun, SphereLight = point or area."),

  /* ---------------- Customizing USD (6%) ---------------- */
  q("Customizing USD", 7, "You add a custom schema through…",
    ["editing generatedSchema.usda by hand", "usdGenSchema + plugin registration", "changing the kind"],
    1, "Schemas are generated from a definition and registered with a plugin."),
  q("Customizing USD", 7, "A file format plugin lets you…",
    ["change the look of the usdview panels", "read your own format as a layer", "compress .usdz packages better"],
    1, "An SdfFileFormat plugin presents a foreign format as a USD layer."),
  q("Customizing USD", 7, "Custom kinds are registered…",
    ["in a .usda file through metadata", "through a plugin (plugInfo)", "with an attribute on a prim"],
    1, "You add your own kinds through the plugin system."),
  q("Customizing USD", 7, "A variant fallback is…",
    ["the weakest arc in LIVERPS", "the variant choice when there is no selection", "removing an unused variant set"],
    1, "A fallback decides which variant applies when there is no explicit selection."),

  /* ===================== SCENARIOS (reasoning) ===================== */

  /* -- Composition -- */
  qs("Composition", 3,
    "The root layer has no opinion about radius. Sublayer A (higher) has radius=3, sublayer B (lower) has radius=1. What does the stage see?",
    ["1", "3", "no value"],
    1, "The scan goes down: root is empty → A (stronger) has an opinion = 3. B is not checked any more."),
  qs("Composition", 3,
    "A prim has a reference to @chair.usd@ (radius=2) and a local over with radius=5. What is on the stage?",
    ["2 (reference)", "5 (local)", "the average = 3.5"],
    1, "Local > References. The local over wins, the reference is a fallback."),
  qs("Composition", 3,
    "A prim inherits from class _Base (color=red) and has a local over with color=blue. You remove the local over. What now?",
    ["blue", "red", "no color"],
    1, "Without Local, Inherits remains → red. With the local opinion, blue won (Local > Inherits)."),
  qs("Composition", 3,
    "roughness: specializes </_Base> = 0.5, reference = 0.3, local = 0.2. You remove the local opinion. Which one wins?",
    ["0.5 (specializes)", "0.3 (reference)", "0.2"],
    1, "After Local is removed: References (0.3) beat Specializes (the weakest)."),
  qs("Composition", 3,
    "A prim has a payload, but it is UNLOADED. Do the opinions from the payload affect the values?",
    ["Yes - a payload always composes", "No, not until it is loaded", "Only for geometry, not for attributes"],
    1, "A deferred payload = its content does not take part in composition until it is loaded."),
  qs("Composition", 3,
    "base.usda: references = [@A@]. A stronger layer does: prepend references = [@B@]. The final reference list?",
    ["[@B@] - prepend overwrites the list", "[@B@, @A@] - B before A", "[@A@, @B@]"],
    1, "References are LIST-EDITABLE: prepend adds to the front, it does not overwrite. This is not winner-take-all."),

  /* -- Debugging -- */
  qs("Debugging", 7,
    "An attribute has a value that is NOT in your shot layer (the strongest). Where does it come from?",
    ["It is a bug - the value came from nowhere", "From a weaker arc (the shot has no opinion)", "From timeSamples in another layer of the shot"],
    1, "When the strongest layer says nothing, the first weaker one with an opinion wins."),
  qs("Debugging", 7,
    "After a layer was added, a prim disappeared from the render. The most likely cause?",
    ["A stronger layer sets active = false", "Too many properties on the prim", "A wrong layer file name in subLayers"],
    0, "Deactivation in a stronger layer prunes the prim and its subtree. Also check an over with no def, and class."),
  qs("Debugging", 7,
    "usdview shows the prim in the hierarchy, but nothing renders. What do you check first?",
    ["the number of layers in the layer stack", "visibility, purpose, specifier", "the size of the .usdc file on disk"],
    1, "A prim visible in the tree but not in the render: visibility=invisible, purpose, or the specifier class."),

  /* -- Content Aggregation -- */
  qs("Content Aggregation", 5,
    "1000 identical trees, each in a different place, with minimal memory. Does native instancing let you give each one a different transform?",
    ["No - instances are identical", "Yes - the transform is outside the prototype", "Only through a PointInstancer, not native"],
    1, "The prototype (the inside) is shared. The instance transform lives outside it, so per-instance values are fine."),
  qs("Content Aggregation", 5,
    "You want 1 of 1000 native instances to have a different material. What do you do?",
    ["Edit a prim inside the prototype", "De-instance this one, or add an ad-hoc arc", "You cannot - you must copy the asset"],
    1, "The inside of a prototype is read-only for a single instance → you must detach it or vary it with an arc."),

  /* -- Data Modeling -- */
  qs("Data Modeling", 1,
    "An attribute has timeSamples {10:5, 20:10} and default=1. What does a query at time 5 return?",
    ["1 - the default value", "5 - the first sample is held", "0 - there is no value before the samples"],
    1, "When there are timeSamples, the default is ignored in time queries; before the first sample the value is 'held'."),
  qs("Data Modeling", 1,
    "You want a property to point to a material prim (not carry a value). What do you use?",
    ["an attribute of type asset (@path@)", "a relationship (targets)", "metadata"],
    1, "Pointing to other paths is a relationship (for example material:binding), not an attribute."),

  /* -- Pipeline / Data Exchange -- */
  qs("Pipeline Development", 4,
    "You publish an asset; downstream must be able to swap its version without touching the scenes that use it. How?",
    ["Flatten into one file with the version", "Reference + asset resolver (a versioned path)", "Copy the file into the shot by hand"],
    1, "The reference keeps the dependency; the resolver swaps the version transparently. Flatten would 'bake' it."),
  qs("Data Exchange", 6,
    "You must send a scene as ONE file with no external dependencies. The most sensible way?",
    ["Change all files to .usda", "Flatten it or pack it into .usdz", "Remove the materials"],
    1, "Flatten collapses the composition into one layer; .usdz packs the layer + dependencies into one file."),

  /* ===================== PXR CODE (code reading) ===================== */

  /* -- Composition -- */
  qc("Composition", 3,
    `prim.GetReferences().AddReference("chair.usd")`,
    "The prim already has one reference. What does this code do?",
    ["Replaces the existing reference with the new one", "Adds a reference - the old one stays", "Loads a payload from this file"],
    1, "References are list-editable: AddReference adds an entry to the list and overwrites nothing."),
  qc("Composition", 3,
    `vs = prim.GetVariantSets().GetVariantSet("color")
vs.SetVariantSelection("red")`,
    "What does this code author?",
    ["A new variant 'red' with empty content", "An opinion about the variant selection in the edit target", "It removes the other variants from the set"],
    1, "SetVariantSelection writes the variant choice - it is an opinion like any other and is subject to composition."),
  qc("Composition", 3,
    `layer = stage.GetRootLayer()
layer.subLayerPaths.insert(0, "fix.usda")`,
    "Where does fix.usda land in terms of strength?",
    ["At the end - the weakest sublayer", "At the start - the strongest sublayer", "Outside the layer stack, as a session layer"],
    1, "Earlier in the subLayers list = higher in the stack = stronger. insert(0, ...) gives the strongest position."),
  qc("Composition", 3,
    `stage.SetEditTarget(stage.GetSessionLayer())
prim.GetAttribute("radius").Set(5.0)`,
    "Where does this opinion land, and what happens to it when the scene is saved?",
    ["In the root layer - it is saved with the file", "In the session layer - it is not saved", "Nowhere - the session layer is read-only"],
    1, "The session layer holds runtime overrides: they beat the root layer, but they are not saved with Save."),
  qc("Composition", 3,
    `stage = Usd.Stage.Open("city.usda", Usd.Stage.LoadNone)`,
    "How does this scene open?",
    ["With all payloads loaded", "With the payloads DEFERRED (unloaded)", "Without sublayers"],
    1, "LoadNone = nothing from the payloads enters composition until you call Load. A fast start for big scenes."),
  qc("Composition", 3,
    `stage.Load("/City/District_07")`,
    "What does this code do on a stage opened with LoadNone?",
    ["Loads the payloads under this path", "Opens a new layer file of the district", "Sets the edit target to this path"],
    0, "Load(path) brings in the payloads in the subtree - selective loading of a part of a huge scene."),
  qc("Composition", 3,
    `prim.GetInherits().AddInherit("/_class_Robot")`,
    "What effect does this code have?",
    ["Copies the class content into the prim once", "Adds an inherits arc to /_class_Robot", "Changes the typeName of the prim to the class type"],
    1, "Inherits is a live arc (strong, right after Local): an edit of the base class broadcasts to the inheriting prims."),
  qc("Composition", 3,
    `prim.GetPayloads().AddPayload("heavy_geo.usd")`,
    "How does the effect differ from AddReference on the same file?",
    ["Not at all - they are aliases", "A payload can be deferred; it is weaker", "A payload is stronger than a reference in LIVERPS"],
    1, "Mechanically similar to a reference, but the content can be deferred and it stands lower in LIVERPS."),

  /* -- Data Modeling -- */
  qc("Data Modeling", 1,
    `from pxr import Sdf
attr = prim.CreateAttribute("wetness", Sdf.ValueTypeNames.Float)`,
    "What was created?",
    ["A relationship named wetness", "A float attribute with no value", "Prim metadata with the type float"],
    1, "CreateAttribute defines an attribute of the given type; you author the value separately with Set."),
  qc("Data Modeling", 1,
    `attr.Set(3.0, Usd.TimeCode(24))`,
    "What does this code author?",
    ["The default value", "A time sample at frame 24", "Time metadata"],
    1, "Set with a timeCode = a time sample. Set with no time argument = the default."),
  qc("Data Modeling", 1,
    `attr.Set(3.0)`,
    "And this one (with no timeCode)?",
    ["A time sample at frame 0", "The default value of the attribute", "It deletes all timeSamples"],
    1, "No timeCode = Usd.TimeCode.Default() = the default value. Existing samples stay."),
  qc("Data Modeling", 1,
    `rel = prim.CreateRelationship("look")
rel.AddTarget("/World/Looks/Rust")`,
    "What was created?",
    ["An attribute of type asset with a path", "A relationship to /World/Looks/Rust", "A reference to a prim with a material"],
    1, "A relationship holds targets (paths) - it points, it carries no value. Targets are list-editable too."),
  qc("Data Modeling", 1,
    `print(prim.GetTypeName())`,
    "What does it print for a prim defined as def Mesh \"Box\"?",
    ["'def'", "'Mesh'", "'/World/Box'"],
    1, "GetTypeName returns the schema type (typed/IsA). The specifier and the path are separate things."),
  qc("Data Modeling", 2,
    `from pxr import UsdGeom, Sdf
pv = UsdGeom.PrimvarsAPI(prim).CreatePrimvar(
    "wetness", Sdf.ValueTypeNames.Float)`,
    "What will the new property be called?",
    ["wetness", "primvars:wetness", "inputs:wetness"],
    1, "Primvars live in the primvars: namespace - they are interpolated over the geometry and inherited down."),

  /* -- Debugging -- */
  qc("Debugging", 7,
    `prim.SetActive(False)`,
    "What happens to the prim and its subtree?",
    ["They are deleted from the layer file on disk", "The subtree drops out of composition and Traverse", "They become invisible, but stay in Traverse"],
    1, "Deactivation is an opinion (the active metadata), not deleting data. The children are not composed, and the prim itself stays as an empty shell that Traverse skips."),
  qc("Debugging", 7,
    `UsdGeom.Imageable(prim).MakeInvisible()`,
    "How does this differ from SetActive(False)?",
    ["Not at all - two ways to write the same thing", "The prim stays in composition, it does not render", "It removes the geometry, but keeps the transform"],
    1, "Visibility is a render attribute - the prim and its children still compose. Active cuts it out of composition."),
  qc("Debugging", 7,
    `for spec in prim.GetPrimStack():
    print(spec.layer.identifier)`,
    "What do you get?",
    ["The list of the prim's children, in order", "The layers with opinions about this prim", "The edit history of this prim in the file"],
    1, "GetPrimStack = debugging composition: where (from which layers and arcs) this prim comes from."),
  qc("Debugging", 7,
    `count = len(list(stage.Traverse()))`,
    "Which prims does Traverse NOT count (default predicate)?",
    ["Invisible ones (visibility = invisible) and those with purpose = guide", "Inactive, undefined, unloaded, class", "Lights, cameras and materials - they are not geometry"],
    1, "The default predicate: active + defined + loaded + not abstract. Visibility and purpose do not matter - they are render concerns, not Traverse."),

  /* -- Data Exchange -- */
  qc("Data Exchange", 6,
    `flat = stage.Flatten()`,
    "What does Flatten return?",
    ["A new UsdStage with one layer", "An Sdf.Layer with the composed result", "A .usdz file"],
    1, "Flatten collapses the whole composition into one Sdf layer - the visible values stay; the arcs, dependencies and unselected variants disappear."),
  qc("Data Exchange", 6,
    `stage.Export("delivery.usdc")`,
    "What goes into delivery.usdc?",
    ["Only the root layer, without sublayers", "The flattened scene as a crate", "A list of dependencies to pack"],
    1, "Export flattens and writes. The extension decides the encoding (.usdc = binary crate)."),
  qc("Data Exchange", 6,
    `layer = Sdf.Layer.FindOrOpen("prop.usda")
print(len(layer.rootPrims))`,
    "What are you looking at?",
    ["The composed stage (the Usd view)", "The raw layer (Sdf)", "The Hydra renderer cache"],
    1, "An Sdf.Layer is a single file before composition. You get the Usd view through Usd.Stage.Open."),
  qc("Data Exchange", 6,
    `from pxr import UsdUtils
UsdUtils.CreateNewUsdzPackage("prop.usd", "prop.usdz")`,
    "What does this code do?",
    ["Compresses the file with deflate zip", "Packs the layer and its dependencies into .usdz", "Converts a crate to ASCII text"],
    1, ".usdz is an uncompressed package archive for distribution: one file, zero external dependencies."),

  /* -- Pipeline Development -- */
  qc("Pipeline Development", 4,
    `layer = stage.GetRootLayer()
layer.defaultPrim = "Robot"`,
    "Why set defaultPrim in a published asset?",
    ["It speeds up loading the asset", "References with no path land on /Robot", "It changes the kind of /Robot to a model"],
    1, "defaultPrim = the asset contract: a consumer can reference the file alone, without knowing the internal paths."),
  qc("Pipeline Development", 4,
    `stage = Usd.Stage.CreateNew("robot.usda")
xf = UsdGeom.Xform.Define(stage, "/Robot")`,
    "What does Define do?",
    ["Creates an over with no type", "Authors def Xform '/Robot'", "Only reserves the path in the stage"],
    1, "Define = def + type. For only adding opinions there is OverridePrim (over)."),
  qc("Pipeline Development", 4,
    `mask = Usd.StagePopulationMask(["/City/SetA"])
stage = Usd.Stage.OpenMasked("city.usda", mask)`,
    "Why use this in a pipeline?",
    ["To validate the selected subtree", "It composes only the given subtree", "It hides the other prims in the render"],
    1, "A population mask limits what enters composition at all. A performance tool for big scenes."),
  qc("Pipeline Development", 4,
    `stage.GetRootLayer().Save()`,
    "What is saved?",
    ["The whole composed scene in one file", "Only the root layer - its own opinions", "The session layer together with the root layer"],
    1, "Save writes THIS layer. Composition is a view - there is no single 'scene file' unless you use Flatten/Export."),

  /* -- Content Aggregation -- */
  qc("Content Aggregation", 4,
    `Usd.ModelAPI(prim).SetKind("component")`,
    "What does this code author?",
    ["The schema type of the prim (typeName)", "The kind metadata", "The instanceable flag of the prim"],
    1, "Kind (component/assembly/group/subcomponent) is metadata read through ModelAPI - the base of the model hierarchy."),
  qc("Content Aggregation", 5,
    `prim.SetInstanceable(True)`,
    "When does this code really give instancing?",
    ["Always - every prim becomes an instance", "When the prim has an arc (for example a reference)", "When the prim is a class"],
    1, "instanceable works on a subtree composed from an arc; USD creates a shared prototype."),
  qc("Content Aggregation", 5,
    `pi = UsdGeom.PointInstancer.Define(stage, "/Forest")
pi.GetPrototypesRel().AddTarget("/Forest/Protos/Pine")`,
    "What are prototypes in a PointInstancer?",
    ["An attribute with an array of paths", "A relationship that points to prototype prims", "A separate file with geometry"],
    1, "prototypes is a relationship; positions/protoIndices are arrays that map points to prototypes."),

  /* -- Visualization -- */
  qc("Visualization", 2,
    `ball = UsdGeom.Sphere.Define(stage, "/World/Ball")
ball.CreateRadiusAttr(2.0)`,
    "What was created?",
    ["an over Sphere with radius = 2", "a def Sphere with radius = 2", "a PointInstancer with one ball"],
    1, "Define authors a def; CreateRadiusAttr creates or sets the attribute defined by the typed schema Sphere."),
  qc("Visualization", 2,
    `mat = UsdShade.Material.Get(stage, "/Looks/Rust")
UsdShade.MaterialBindingAPI.Apply(mesh.GetPrim()).Bind(mat)`,
    "What does Bind do?",
    ["Copies the shader into the mesh", "Authors the material:binding relationship", "Changes the prim type to Material"],
    1, "A binding is a relationship (material:binding) + applying an API schema. The material stays a separate prim."),

  /* -- Customizing USD -- */
  qc("Customizing USD", 7,
    `UsdShade.MaterialBindingAPI.Apply(prim)`,
    "What exactly does Apply change on the prim?",
    ["It changes the typeName of the prim", "It adds the schema to apiSchemas", "Nothing - it only reads the schema"],
    1, "Apply authors an entry in apiSchemas. The prim type does not change - API schemas are additive."),
  qc("Customizing USD", 7,
    `if prim.HasAPI(UsdShade.MaterialBindingAPI):
    ...`,
    "What does HasAPI check?",
    ["Whether the prim is of type Material", "Whether this API schema was applied", "Whether the prim has a material:binding relationship"],
    1, "HasAPI reads apiSchemas - you see which additive schemas are on the prim."),

  /* ============ NEW: coverage of the deeper lessons and the Run steps ============ */

  /* -- Composition: edit target, session layer, department layers -- */
  qs("Composition", 3,
    "You switched the edit target to the session layer, set radius = 99 and saved the scene with Save(). What is in the file?",
    ["radius = 99 from the session layer", "The old value from the root layer", "The file is empty after saving"],
    1, "The session layer is an anonymous layer (its identifier starts with anon:). It beats the root layer for the session, but Save() does not persist it."),
  qs("Composition", 3,
    "Your asset has a thin interface and a payload layer that ONLY sublayers the department layers. The reference fails with 'Unresolved payload prim path', although the prim /Chair exists in the modeling layer. What is missing?",
    [
      "defaultPrim in the payload layer",
      "kind = component on the prim /Chair",
      "A reference instead of a payload in the interface",
    ],
    0, "defaultPrim is metadata of ONE SPECIFIC layer. Sublayers bring in prims, but not their defaultPrim metadata - the payload layer must have its own."),
  qs("Composition", 3,
    "A shot has subLayers = [sh010_light.usda, sh010_anim.usda, sh010_layout.usda]. Lighting and layout authored the same attribute. Which one wins?",
    ["layout - it is last, so it overwrites", "light - it is first in the subLayers list", "It depends on the order the files were saved"],
    1, "Earlier in the subLayers list = higher in the stack = stronger. The layer order of a shot is the hierarchy of department decisions."),
  qc("Composition", 3,
    `stack = attr.GetPropertyStack(Usd.TimeCode.Default())
print(stack[0].layer.identifier)`,
    "What does this line print?",
    [
      "The layer with the weakest opinion",
      "The layer with the strongest opinion",
      "The root layer, whatever the opinions",
    ],
    1, "GetPropertyStack returns the opinions sorted from the strongest. Position 0 answers the question 'where does this value come from'."),

  /* -- Data Exchange: units, axis, round-trip -- */
  q("Data Exchange", 6, "What is the default value of metersPerUnit when a layer does not author it?",
    ["1.0 (meters)", "0.01 (centimeters)", "0.001 (millimeters)"],
    1, "No authored metersPerUnit = centimeters (0.01). That is why an export from a meter-based app without this metadata gives a model 100x too small."),
  qs("Data Exchange", 6,
    "You export from an application where 1 unit = 1 meter, but the converter did not write metersPerUnit. The file has a ball with radius = 100. How big will it be in USD?",
    ["100 meters, as intended", "1 meter - the default 0.01 applies", "An error when opening"],
    1, "Not one number in the geometry changed, and the model is a hundred times too small. This is the most common silent loss in conversion."),
  qs("Data Exchange", 6,
    "You place an asset written in centimeters into a scene in meters. What does USD do when it combines the layers?",
    ["It rescales the asset automatically", "Nothing - USD does not auto-scale layers", "It refuses to compose the layers"],
    1, "Matching units is the job of the converter and validation, not of the engine. The asset is simply 100x too big."),
  q("Data Exchange", 6, "What is the default up axis (upAxis) when it is not authored?",
    ["Z", "Y", "X"],
    1, "Y by default. A Z-up source (for example CAD) written without this metadata is read as Y-up and the model lies on its side."),
  qs("Data Exchange", 6,
    "You export a USD scene to a DCC and back to USD. What are you most likely to lose?",
    [
      "Geometry and attribute values",
      "Composition (references, variants)",
      "Nothing - the round-trip is lossless",
    ],
    1, "A DCC imports the RESULT of composition, not its structure. You get one flat layer - the same loss as with flatten."),

  /* -- Pipeline: the asset contract and the validation gate -- */
  qs("Pipeline Development", 4,
    "Which of these actions BREAKS the asset contract for shots that already use it?",
    [
      "Changing defaultPrim in the published asset file",
      "Rebuilding the geometry inside the modeling layer",
      "Adding a new prim to the asset",
    ],
    0, "Changing defaultPrim breaks every reference written with no prim path. The content can be rebuilt freely - the contract is the names, not the geometry."),
  qs("Pipeline Development", 4,
    "A modeler rebuilt the modeling layer from scratch: a different topology, prims moved inside the asset. A shot references @chair.usd@ with the variant 'red'. What happens to the shot?",
    [
      "It breaks - all shots must be rebuilt",
      "Nothing - the contract (the names) did not change",
      "It loses the 'red' variant selection",
    ],
    1, "This is what an asset interface is about: the shot knows only the file name, the variant set and the variant. The rest is replaceable."),
  qs("Pipeline Development", 4,
    "Two departments (modeling and lookdev) must work on the same asset in parallel. How is this done in a USD pipeline?",
    [
      "Each one edits the same file in turn",
      "Each one has its own layer; a sublayer combines them",
      "Lookdev copies the asset and merges by hand",
    ],
    1, "Layers per department (workstreams) sublayered together - nobody enters someone else's file and nothing is overwritten destructively."),
  qs("Pipeline Development", 4,
    "An asset went into 15 shots without metersPerUnit metadata and without defaultPrim. Why are such errors especially dangerous?",
    [
      "Because the scene will not open in usdview",
      "Because they are silent - nobody gets an error",
      "Because they break only the render, not composition",
    ],
    1, "You notice only when the model turns out 100x too small or a reference with no path does not work - in a dozen shots at once. Hence a validation gate before publishing."),

  /* -- Content Aggregation: refinement and the number of prototypes -- */
  qs("Content Aggregation", 5,
    "100 instanceable prims reference the same asset. 40 have the variant selection 'summer', 60 have 'autumn'. How many prototypes are created?",
    ["100", "2", "1"],
    1, "The stage groups instances by a key (arcs + variant selections). Two different selections = two keys = two prototypes, shared by all instances with the same key."),
  qs("Content Aggregation", 5,
    "You want 1000 trees in 1000 different shades of green without multiplying prototypes. What do you use?",
    [
      "A separate variant selection for each tree",
      "Varying primvars on the instancer",
      "De-instancing all the trees",
    ],
    1, "Primvars give a value per instance without affecting the key. A variant selection is the opposite: each new one creates a new prototype."),
  q("Content Aggregation", 5, "invisibleIds in a PointInstancer is…",
    ["an array of positions of hidden trees", "a list of instance ids to hide", "a list of prototypes excluded from the render"],
    1, "invisibleIds lists instance ids that do not render (the values from ids, or plain indices when ids is not authored). The instance stays in the arrays - this is cheap and reversible."),
  qs("Content Aggregation", 5,
    "One tree from a PointInstancer must be different (broken, with a nest). How do you do it?",
    [
      "Edit the prototype of this one tree",
      "Hide it in invisibleIds and add a plain prim",
      "Change its protoIndices to -1",
    ],
    1, "Promotion: you hide the instance and place a full prim next to it. You pay memory only for this one tree."),

  /* -- Debugging: three ways to disappear -- */
  qs("Debugging", 7,
    "A prim is in Traverse, has visibility = inherited, and still does not appear in the render. What do you check?",
    ["active on the prim and its ancestors", "purpose (for example guide does not go to the render)", "the number of properties"],
    1, "purpose has the values default, render, proxy and guide. A prim with purpose = guide is visible and present in Traverse, but it is helper geometry."),
  qs("Debugging", 7,
    "A prim disappeared from Traverse completely, together with its whole subtree - even TraverseAll does not show its children. What happened?",
    [
      "It was set to visibility = invisible",
      "It was set to active = false (deactivation)",
      "Its purpose was changed to guide",
    ],
    1, "Only deactivation cuts a prim out of composition. Visibility and purpose leave the prim on the stage; they change only rendering."),
  qs("Debugging", 7,
    "A ticket: 'the chair ChairB is black, it was supposed to be brown'. You run GetPropertyStack and see two opinions: sh010_light.usda (black) and chair_look.usda (brown). What does it mean?",
    [
      "The asset is broken - lookdev must be fixed",
      "The lighting department overrode the lookdev color in the shot",
      "The two layers cancel out - the result is random",
    ],
    1, "The lookdev opinion did not disappear - it lost. This is non-destructive editing: you remove the stronger override and the weaker value comes back by itself."),

  /* -- Visualization: the material network -- */
  qc("Visualization", 2,
    `color3f inputs:diffuseColor.connect = </Mat/Tex.outputs:rgb>`,
    "Which way does the data flow here?",
    [
      "From the shader to the texture - the path points to the target",
      "From the texture to the shader - the path points to the source",
      "Both ways",
    ],
    1, "You author a connection on the receiver's input, and it points to the source's output. The data flows opposite to the path."),
  q("Visualization", 2, "material:binding is…",
    ["a connection (.connect) like the ones between shaders", "a relationship (rel) to a material", "an attribute of type asset with a path to the material"],
    1, "Connections (.connect) link shaders in a network. Geometry is bound to a material by the RELATIONSHIP material:binding, through MaterialBindingAPI."),
  qs("Visualization", 2,
    "In a shader you see side by side: inputs:roughness = 0.4 and inputs:diffuseColor.connect = </Mat/Tex.outputs:rgb>. How do they differ?",
    [
      "Not at all - two ways to write the same thing",
      "A fixed value vs a wire to a node",
      "The second line is a syntax error",
    ],
    1, "The same inputs: prefix, a completely different mechanism. The .connect suffix turns the input into a connection instead of a value."),

  /* ---------------- Customizing USD: closing the thinnest area ------ */
  q("Customizing USD", 7, "Which tool generates the files of a custom schema?",
    ["usdchecker", "usdGenSchema", "usdcat"],
    1, "usdGenSchema reads schema.usda and produces generatedSchema.usda plus entries in plugInfo.json."),
  q("Customizing USD", 7, "A codeless schema is a schema that…",
    [
      "has no properties at all",
      "works without compiling C++",
      "can be used only for lights",
    ],
    1, "With skipCodeGeneration no C++ code is created. You register the schema at runtime and it works right away."),
  q("Customizing USD", 7, "The file through which all extensions enter USD is…",
    ["schema.usda", "plugInfo.json", "layer.usda"],
    1, "Kinds, schemas, file format plugins - everything registers through a folder with plugInfo.json."),
  qs("Customizing USD", 7,
    "You registered a plugin with custom kinds, but GetBaseKind throws 'Unknown kind'. What went wrong?",
    [
      "Kinds must be defined in .usda, not in a plugin",
      "The registry was queried before the plugin was registered",
      "Custom kinds are not supported in Python",
    ],
    1, "USD registries initialize lazily, but only once. RegisterPlugins must come before the first read - otherwise the plugin is silently ignored."),
  qs("Customizing USD", 7,
    "Your custom kind 'prop' has baseKind = 'component'. Is a prim with kind = 'prop' a model?",
    ["No, only built-in kinds are models", "Yes - it inherits from component, IsModel() = True", "It depends on the prim type (Xform or Mesh)"],
    1, "Custom kinds inherit from the built-in ones and follow the same model hierarchy rules, including contiguity."),
  qs("Customizing USD", 7,
    "A prim has a custom type Turntable with the attribute studio:diameter = 30 defined in the schema. The saved .usda file does NOT have this attribute. What does a read return?",
    ["None - the attribute is not in the file", "30.0 - the default value from the schema", "An error - the attribute does not exist"],
    1, "A scene stores only what differs from the default values. That is why USD files are small, and a schema change works right away for existing scenes."),
  qs("Customizing USD", 7,
    "You add a new attribute with a default value to your custom schema. What happens to a thousand existing scenes that use it?",
    [
      "They must all be migrated with a script",
      "Nothing - they get the attribute from the schema right away",
      "They stop opening until they are migrated",
    ],
    1, "This is one of the main advantages of schemas: you extend the definition, not the data. No file migration."),
  qs("Customizing USD", 7,
    "In plugInfo.json your schema has schemaKind = 'singleApplyAPI'. What does it mean for a prim?",
    [
      "The prim gets this typeName instead of the current one",
      "Extra properties + an entry in apiSchemas",
      "The prim becomes abstract, like a class",
    ],
    1, "An API schema is additive and does not change the type. concreteTyped gives a typeName - and such a prim has exactly one."),
  qs("Customizing USD", 7,
    "A variant set is defined, it has two variants, nobody authored a selection and there is no fallback. What does it contribute to composition?",
    ["The first variant in the list", "Nothing - no variant comes in", "All variants at once, merged"],
    1, "There is no 'first variant by default'. With no selection and no fallback, a variant set contributes no opinions."),
  qs("Customizing USD", 7,
    "A studio sets a global variant fallback for the set 'lod' to 'proxy'. In a scene someone explicitly selected 'render'. Which one applies?",
    ["proxy - the fallback is global", "render - an explicit selection beats the fallback", "Both at once, the winner is random"],
    1, "A fallback works ONLY when no selection is authored. The selection itself is an opinion and goes through normal composition."),
  qc("Customizing USD", 7,
    `from pxr import Plug
Plug.Registry().RegisterPlugins(os.path.abspath("studioSchema"))`,
    "What does this line do?",
    [
      "Installs the studioSchema package from PyPI",
      "Registers a folder with plugInfo.json",
      "Compiles the schema into a C++ library",
    ],
    1, "RegisterPlugins points to the plugin folder. It must run before the matching registry is queried for the first time."),
  qc("Customizing USD", 7,
    `Usd.Stage.SetGlobalVariantFallbacks({"lod": ["proxy"]})`,
    "Where is this choice stored?",
    [
      "In the root layer of the scene as metadata",
      "Nowhere in the scene - it is configuration",
      "In the session layer of the current stage",
    ],
    1, "A fallback is configuration outside the scene. The files stay untouched, and the rule applies to all scenes opened in this environment."),
  /* ================= Scenario questions, set 2 (q150+) =================
   * Every answer is backed by output from USD 25.08: the fact scripts,
   * the Converter track in the Run steps, the "change one thing" tasks and
   * the Predict / Find-the-bug situations.
   * ======================================================================== */

  /* ---------------- Visualization ---------------- */
  qs("Visualization", 2,
    "An object does not fit in the frame. You change only the camera focalLength from 50 to 25. What happens?",
    [
      "The camera moves 25 units away from the object",
      "The frame gets wider - the angle goes from about 24° to 45°",
      "Nothing - focalLength controls only depth of field",
    ],
    1, "A shorter focal length with the same sensor is a wider field of view. With horizontalAperture 20.955 the horizontal FOV grows from 23.67° to 45.48°. The camera position does not change."),
  qs("Visualization", 2,
    "A camera stands at (0, 0, 10) with no rotation, an object at (0, 0, 0). Is the object in the frame?",
    [
      "No - a camera with no rotation looks along +Z",
      "No - a camera with no rotation looks down, along -Y",
      "Yes - a camera with no rotation looks along -Z",
    ],
    2, "UsdGeomCamera looks along -Z of its local space. From the point (0, 0, 10) that is straight at the origin."),
  qs("Visualization", 2,
    "A camera has clippingRange = (1, 1000). Mountains 5000 units away disappeared from the render. Why?",
    [
      "They lie beyond the far plane, so they were cut off",
      "clippingRange is in meters, and the scene is in cm",
      "The mountains have purpose guide and the renderer skips them",
    ],
    0, "clippingRange is the near and far distances in scene units. Everything farther than far is cut off. The default value is (1, 1000000)."),
  qs("Visualization", 2,
    "An architect wants a view with no perspective from the same camera. What do you change?",
    [
      "focalLength = 0, that is a camera with no focal length",
      "token projection = \"orthographic\"",
      "horizontalAperture equal to verticalAperture",
    ],
    1, "projection has two values: perspective (the default) and orthographic. A zero focal length does not give a parallel projection."),
  qs("Visualization", 2,
    "You copy a camera (focalLength 50, horizontalAperture 20.955) from a scene in cm to a scene in meters, with no change of values. What happens to the frame?",
    [
      "It is 100 times wider, because the focal length grew",
      "It is 100 times narrower, because the sensor grew",
      "No change - the ratio of focal length to sensor counts",
    ],
    2, "The focal length and the sensor are in the same unit (tenths of a scene unit), so the field of view depends only on their ratio: 23.67° in both scenes."),
  qs("Visualization", 2,
    "A CAD model with sharp edges has rounded corners in the final render, as if it were inflated. The most likely cause?",
    [
      "Normals were written as faceVarying instead of vertex",
      "No subdivisionScheme = \"none\"",
      "metersPerUnit set to 0.01 instead of 1.0",
    ],
    1, "subdivisionScheme has the default value catmullClark, so the renderer can smooth the mesh like a subdivision surface. Converters from formats with no subdivision write none explicitly."),
  qs("Visualization", 2,
    "/Set has a material:binding to Red with bindMaterialAs = \"strongerThanDescendants\". /Set/Box has its own binding to Blue. Which material does Box get?",
    [
      "Blue - the binding closest to the geometry always wins",
      "Red - a parent with this strength beats the child's binding",
      "None - two bindings on one path are a conflict",
    ],
    1, "strongerThanDescendants on an ancestor reverses the default rule. With weakerThanDescendants (the default) Box would get Blue."),
  qs("Visualization", 2,
    "/Set has a material:binding to Red, and /Set/Box has its own binding to Blue. Nobody set bindMaterialAs. What does Box get?",
    [
      "Blue - the binding closer to the geometry wins",
      "Red - a parent binding always beats the child",
      "Red and Blue mixed half and half in the shader",
    ],
    0, "The default strength is weakerThanDescendants: the binding closest to the geometry wins. Only strongerThanDescendants on an ancestor reverses this."),
  qs("Visualization", 2,
    "Box has a material:binding to Red and a material:binding:preview to Proxy. The final renderer asks for the purpose full. What does it get?",
    [
      "Proxy - preview serves all renderers",
      "Nothing - without binding:full there is no material",
      "Red - there is no full binding, so it takes allPurpose",
    ],
    2, "The renderer asks for its purpose, and when there is no binding with that purpose, it takes the plain material:binding (allPurpose)."),
  qs("Visualization", 2,
    "Box has a material:binding to Red and a material:binding:preview to Proxy. The viewport asks for the purpose preview. Which material does it pick?",
    [
      "Proxy - the binding for preview takes priority",
      "Red - allPurpose always beats bindings with a purpose",
      "Both at once, the viewport shows them in turn",
    ],
    0, "A binding with a matching purpose beats allPurpose. This is how one asset has a light material in the viewport and the full one in the render."),
  qs("Visualization", 2,
    "A light has inputs:intensity = 1000 and exposure = 0. You want the same effect with inputs:exposure = 1. What intensity do you set?",
    [
      "1000 - exposure works only in the camera",
      "2000 - exposure divides intensity by 2",
      "500 - brightness is intensity x 2^exposure",
    ],
    2, "The brightness of a light is intensity times 2 to the power of exposure: 1000 x 2^0 = 500 x 2^1. In Storm both versions give an identical pixel."),
  qs("Visualization", 2,
    "You set inputs:colorTemperature = 3200 on a light, and the light is still white. Why?",
    [
      "enableColorTemperature is false by default",
      "Temperature works only together with a DomeLight",
      "3200 K is white, warmth starts at 6500 K",
    ],
    0, "Color temperature is off until you write inputs:enableColorTemperature = true. The default temperature is 6500 K; lower values give warmer light."),
  qs("Visualization", 2,
    "A Y-up scene, the floor in the XZ plane. You add a DistantLight with no rotation and the floor stays dark. Why?",
    [
      "A DistantLight works only together with a DomeLight",
      "A DistantLight shines along -Z, parallel to the floor",
      "A DistantLight lights only models (kind)",
    ],
    1, "A DistantLight shines along -Z of its transform. For light from above you must rotate it, for example rotateX = -90 or at an angle."),
  qs("Visualization", 2,
    "The light Key must light everything except the chair ChairB. What do you write on the light?",
    [
      "rel collection:shadowLink:includes = </World/ChairB>",
      "token visibility = \"invisible\" on ChairB",
      "rel collection:lightLink:excludes = </World/ChairB>",
    ],
    2, "Each light has a lightLink collection (who it lights) and a shadowLink collection (which objects cast its shadows). excludes removes the listed prims from the lighting."),
  qs("Visualization", 2,
    "You add a new light and create no collections. What does it light?",
    [
      "Nothing - you must add includes first",
      "Everything - lightLink has includeRoot = true",
      "Only the prims that are its siblings",
    ],
    1, "The lightLink and shadowLink collections have includeRoot = true, so by default they cover the whole scene. You narrow them with includes and excludes."),
  qs("Visualization", 2,
    "A SphereLight must shine like a spotlight, in a cone. What do you use?",
    [
      "ShadowAPI and inputs:shadow:enable",
      "ShapingAPI and inputs:shaping:cone:angle",
      "A switch to a DistantLight with inputs:angle",
    ],
    1, "ShapingAPI gives the shape of the beam; the cone is inputs:shaping:cone:angle. ShadowAPI controls shadows, not the shape of the light."),
  qc("Visualization", 2,
    `bb = UsdGeom.BBoxCache(Usd.TimeCode.Default(), [UsdGeom.Tokens.default_])
print(bb.ComputeWorldBound(asset).ComputeAlignedRange())`,
    "The asset geometry has purpose = \"render\", and the proxy has \"proxy\". Nothing has the purpose default. What does this code print?",
    [
      "An empty range - render and proxy are not in the list",
      "The bbox of the render geometry, because it is the final geometry",
      "The bbox of both, because purpose does not affect bboxes",
    ],
    0, "BBoxCache counts only the purposes in the list. [default] gives an empty range, [default, render] the bbox of the geometry, [default, proxy] the bbox of the proxy."),
  qs("Visualization", 2,
    "The parent /Group is invisible and has the children A, B, C. You call MakeVisible() on /Group/A. What about B and C?",
    [
      "They also become visible together with the parent",
      "They stay hidden - USD writes invisible on them",
      "They disappear from the stage as after SetActive(False)",
    ],
    1, "To show A, MakeVisible removes invisible from the parent, and so as not to reveal the siblings, it writes visibility = invisible on B and C. After this operation the file has more opinions than before."),
  qs("Visualization", 2,
    "The parent /Rig has purpose = \"guide\". The child Plain has no purpose of its own, the child Render has purpose = \"render\". What does ComputePurpose() return?",
    [
      "Both: guide, because the parent wins",
      "Plain: default, Render: render",
      "Plain: guide, Render: render",
    ],
    2, "Purpose is inherited down, but only where the prim has none of its own. A child with an authored purpose keeps its own."),
  qs("Visualization", 2,
    "The material displays correctly, and usdchecker rejects the file with the rule MaterialBindingAPIAppliedChecker. What is missing?",
    [
      "A UsdPreviewSurface shader in the material",
      "apiSchemas = [\"MaterialBindingAPI\"] on the prim",
      "A material:binding relationship on the material itself",
    ],
    1, "material:binding should sit on a prim with MaterialBindingAPI applied. USD 25.08 still takes such a binding into account and only warns, which is why the error shows only at validation."),

  /* ---------------- Data Modeling ---------------- */
  qs("Data Modeling", 1,
    "shot.usda has double radius = None for a ball, and the weaker base.usda has radius = 5. What does Get() return in USD 25.08?",
    [
      "5.0 - a block works only inside one layer",
      "None - the block switches off weaker opinions",
      "1.0 - the default value from the schema comes back",
    ],
    1, "A block switches off weaker opinions. In 25.08 Get() then returns None, although GetResolveInfo() reports the source as fallback. Do not assume the schema value comes back."),
  qs("Data Modeling", 1,
    "A weaker layer sets radius = 5. You want it to stop counting, without writing a new value. What do you write in the stronger layer?",
    [
      "double radius = None (a block)",
      "Nothing - it is enough not to have this line",
      "double radius = 0 as a neutral value",
    ],
    0, "No opinion in the stronger layer means the 5 from the weaker one wins. A block (= None or attr.Block()) is an opinion that switches off weaker values."),
  qs("Data Modeling", 1,
    "A file has normal3f[] normals and vector3f[] velocities. How does the data itself differ?",
    [
      "normal3f is normalized when it is written",
      "vector3f has a fourth component w",
      "Not at all - both are GfVec3f, the role differs",
    ],
    2, "Both types store three floats. The role (Normal, Vector) tells tools how to treat the numbers, for example in a transform."),
  qs("Data Modeling", 1,
    "A converter writes UVs. Which type tells tools that two floats are texture coordinates?",
    [
      "texCoord2f - the role TextureCoordinate",
      "float2 - UVs are just two floats",
      "double2 - UVs need double precision",
    ],
    0, "texCoord2f stores a GfVec2f with the role TextureCoordinate. The UsdGeom convention is texCoord2f[] primvars:st."),
  qc("Data Modeling", 2,
    `matrix4d xformOp:transform = ( (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (5, 2, 0, 1) )
uniform token[] xformOpOrder = ["xformOp:transform"]`,
    "Where is this prim?",
    [
      "At (0, 0, 0) - the last row is ignored",
      "At (5, 2, 0) - the translation is in the last row",
      "At (1, 1, 1) - the matrix diagonal is the position",
    ],
    1, "Matrices in USD are written row by row, and the translation sits in the fourth row. ComputeLocalToWorldTransform gives the translation (5, 2, 0)."),
  qs("Data Modeling", 1,
    "You create a prim with Sdf.CreatePrimInLayer(layer, \"/Chair\") and open the stage. Chair does not appear in Traverse. Why?",
    [
      "Sdf does not write prims before Save()",
      "Traverse skips prims made with the Sdf API",
      "Sdf creates the prim as an over, not a def",
    ],
    2, "CreatePrimInLayer creates a spec with the specifier over. A prim with only an over is not defined, so the default Traverse skips it. After spec.specifier = Sdf.SpecifierDef it appears."),
  qs("Data Modeling", 1,
    "A script creates 5000 prims with Sdf in a layer that an open stage uses. Why wrap it in Sdf.ChangeBlock?",
    [
      "One notification instead of thousands",
      "It locks the layer against saving by other processes",
      "It undoes all changes if one of them fails",
    ],
    0, "Without a block, every change sends a separate notification and the open stage recomputes every time. With 5000 prims that is seconds without the block and hundredths of a second with it."),
  qs("Data Modeling", 2,
    "primvars:st on a cube has 4 values and 24 indices, with faceVarying interpolation. How many values does ComputeFlattened() return?",
    [
      "4 - as many as written in the primvar",
      "6 - one for each face",
      "24 - one for each face corner",
    ],
    2, "ComputeFlattened expands an indexed primvar: it replaces each index with a value. Get() returns only the 4 values, IsIndexed() gives True."),
  qs("Data Modeling", 2,
    "A cube has 8 points and 6 quad faces. How many values does a primvar need with uniform, vertex and faceVarying interpolation?",
    [
      "6, 8 and 24",
      "1, 8 and 6",
      "8, 6 and 24",
    ],
    0, "uniform: one value per face, vertex: per point, faceVarying: per corner of each face (6 x 4 = 24)."),
  qs("Data Modeling", 2,
    "A Mesh has rel material:binding = </Looks/Missing>, and there is no such prim. What do GetTargets() and ComputeBoundMaterial() return?",
    [
      "An empty list and a composition error on the stage",
      "The path /Looks/Missing and an invalid material",
      "An error already when the stage opens",
    ],
    1, "A relationship stores a path, not an object - GetTargets() returns it without checking. ComputeBoundMaterial() returns a material whose prim is not valid."),
  qs("Data Modeling", 2,
    "A shader has only color3f inputs:diffuseColor.connect = </Mat/Tex.outputs:rgb>. What does Get() return on this input?",
    [
      "The path /Mat/Tex.outputs:rgb",
      "None - a connection is not a value",
      "The color computed from the texture Tex",
    ],
    1, "A connection is separate information: HasAuthoredConnections() gives True, GetConnections() returns the path. There is no value, so Get() returns None."),
  qc("Data Modeling", 1,
    `attr = mesh.CreateDisplayColorAttr()
print(attr.GetBaseName(), attr.GetNamespace())`,
    "What does it print?",
    [
      "primvars displayColor",
      "displayColor primvars",
      "primvars:displayColor displayColor",
    ],
    1, "The full name is primvars:displayColor. GetBaseName() returns the part after the last colon, GetNamespace() everything before it."),
  qs("Data Modeling", 2,
    "A ball has no radius written in any layer. What do HasAuthoredValue() and Get() return?",
    [
      "False and None - with no opinion there is no value",
      "True and 1.0 - the schema writes it to the file",
      "False and 1.0 - the default value from the schema",
    ],
    2, "The default value lives in the schema, not in the file. HasAuthoredValue() gives False, and Get() returns 1.0 from the Sphere schema."),
  qs("Data Modeling", 1,
    "On a Mesh you add prim.CreateAttribute(\"studio:weight\", Sdf.ValueTypeNames.Double). Is that allowed?",
    [
      "Yes - your own attributes next to the schema are normal",
      "No - a Mesh accepts only attributes from the schema",
      "Only after you register an API schema with this field",
    ],
    0, "A schema defines the built-in properties, but a prim can also have its own. A studio prefix (studio:) protects against clashes with future schema fields."),
  qs("Data Modeling", 1,
    "The asset /Chair has rel studio:target = </Chair/Seat> and string studio:targetText = \"/Chair/Seat\". A shot references it as /ChairA. What do you read on /ChairA?",
    [
      "rel: /ChairA/Seat, string: /Chair/Seat",
      "rel: /Chair/Seat, string: /ChairA/Seat",
      "Both values changed to /ChairA/Seat",
    ],
    0, "Relationship targets are paths that composition maps through the arc. A string is plain text - after the reference it points to a prim that is not on the stage. That is why pointers are written as relationships."),

  /* ---------------- Data Exchange ---------------- */
  qs("Data Exchange", 6,
    "An OBJ converter copied the vertex numbers from the faces 1:1 into faceVertexIndices. A triangle has 3 points. What does UsdGeom.Mesh.ValidateTopology say?",
    [
      "OK - USD also numbers points from one",
      "An error: index 3 is out of the range [0, 3)",
      "OK - the missing point gets (0, 0, 0)",
    ],
    1, "OBJ counts vertices from 1, USD from 0. Without subtracting one, the last index points outside the points array and the topology is invalid."),
  qs("Data Exchange", 6,
    "An OBJ has 4 vt coordinates, and each face corner points to one of them by number. The most faithful encoding in USD?",
    [
      "24 separate st primvars, one per corner",
      "texCoord2f[] on the points, vertex interpolation",
      "primvars:st: 4 values + indices, faceVarying",
    ],
    2, "An indexed primvar is the same mechanism as in OBJ: a list of values and a value number for each corner. Vertex interpolation would lose the UV seams between faces."),
  qs("Data Exchange", 6,
    "usdchecker: Found unresolvable external dependency '.../usd/textures/wood.png'. (fails 'MissingReferenceChecker'). What is wrong?",
    [
      "The texture has the wrong format - usdchecker wants .jpg",
      "There is no texture file at the path from the attribute",
      "The geometry has no MaterialBindingAPI",
    ],
    1, "MissingReferenceChecker checks that every path to a file resolves. A typical converter bug: it wrote the path to the texture, but did not copy the texture itself."),
  qs("Data Exchange", 6,
    "usd/box.usda has @./textures/wood.png@. You copy the texture to usd/wood.png. What does usdchecker say?",
    [
      "Success - usdchecker looks for the texture by name",
      "A warning about the folder, but the file passes",
      "Still an error - the path is usd/textures/wood.png",
    ],
    2, "A path resolves exactly as it is written, relative to the layer file. The fix must match the path in the attribute."),
  qs("Data Exchange", 6,
    "A Mesh has no extent written. What does usdchecker do?",
    [
      "It passes the file - Success!",
      "It rejects the file with an error about extent",
      "It adds the extent itself and saves the file",
    ],
    0, "usdchecker does not require extent. A converter should compute it anyway (UsdGeom.Mesh.ComputeExtent) - tools use it for culling and framing."),
  qs("Data Exchange", 6,
    "Before delivery you want a list of the files an asset needs and of those that are missing. What do you use?",
    [
      "stage.GetUsedLayers() on the open scene",
      "UsdUtils.ComputeAllDependencies",
      "Sdf.Layer.GetExternalReferences()",
    ],
    1, "ComputeAllDependencies returns three lists: layers, files (for example textures) and paths that could not be resolved. GetUsedLayers sees only what the open stage loaded."),
  qs("Data Exchange", 6,
    "You pack a shot opened with LoadNone and collect the files with GetUsedLayers(). The client gets a chair with no geometry. Why?",
    [
      "The payload was not loaded, so it was not there",
      "GetUsedLayers skips all references",
      "A .usdz package cannot contain payloads",
    ],
    0, "GetUsedLayers returns the layers used by the open stage. With LoadNone the payload did not exist, so it did not go into the package. ComputeAllDependencies walks the files and catches payloads no matter what is loaded."),
  qs("Data Exchange", 6,
    "An asset has a sublayer and a reference. What is left after UsdUtils.FlattenLayerStack?",
    [
      "One layer with no arcs at all",
      "The sublayers merged, the references stay",
      "The references merged, the sublayers separate",
    ],
    1, "FlattenLayerStack merges only the layer stack (the sublayers). References are separate arcs and stay. stage.Flatten() does the full flattening."),
  qs("Data Exchange", 6,
    "Why does USD read layers and textures from a .usdz without unpacking it?",
    [
      "USD unpacks the package in the background to a temp folder",
      ".usdz is a binary crate, not an archive",
      "It is a zip with no compression, the data aligned to 64 bytes",
    ],
    2, "The files in a .usdz are stored with no compression, and the data of each one starts at an offset divisible by 64. USD reads them directly from the archive."),
  qs("Data Exchange", 6,
    "An asset packed into asset.usdz has @./textures/wood.png@. What does this path resolve to?",
    [
      "textures/wood.png next to the .usdz file",
      "asset.usdz[textures/wood.png]",
      "Nothing - a package has flat paths",
    ],
    1, "A relative path from a layer in a package resolves to the inside of the package: asset.usdz[textures/wood.png]. A texture next to the .usdz file is not needed."),
  qs("Data Exchange", 6,
    "You pack an asset with a sublayer and a variant set with UsdUtils.CreateNewARKitUsdzPackage. What do you get?",
    [
      "Both .usda layers and the variant set kept",
      "An error - the ARKit version does not accept sublayers",
      "One flattened .usdc layer, with no variant sets",
    ],
    2, "An ARKit package can hold only one USD file, and it must be a .usdc. An asset with several layers is flattened, and USD warns about losing, among other things, the variant sets."),
  qs("Data Exchange", 6,
    "In a plain .usdz package, must the main layer be binary (.usdc)?",
    [
      "Yes - usdzip rejects .usda with an error",
      "No - CreateNewUsdzPackage keeps the .usda",
      "Yes - every package converts to .usdc",
    ],
    1, "A plain package keeps the files as they are. Only the ARKit version (CreateNewARKitUsdzPackage) requires .usdc."),
  qs("Data Exchange", 6,
    "You move textures from textures/ to tex_v2/. What do you use to rewrite the paths in a layer without editing by hand?",
    [
      "UsdUtils.ModifyAssetPaths with a replace function",
      "UsdUtils.FlattenLayerStack with the new folder",
      "Sdf.Layer.Reload() after you move the files",
    ],
    0, "ModifyAssetPaths calls your function for each path in the layer and replaces the path with its result. It changes the layer in memory - writing to disk is a separate Save()."),
  qs("Data Exchange", 6,
    "You want to copy an asset together with its dependencies into a new folder, without packing it into .usdz. What do you use?",
    [
      "stage.Export() to the new folder",
      "UsdUtils.CreateNewUsdzPackage",
      "UsdUtils.LocalizeAsset",
    ],
    2, "LocalizeAsset copies the layer and its dependencies (for example textures/wood.png) into the target folder, keeping the structure. The original stays untouched."),
  qs("Data Exchange", 6,
    "shot.usda in the main folder references assets/chair.usda, and the chair has @./wood.png@. The file wood.png is in both folders. Which one does USD load?",
    [
      "wood.png next to shot.usda, because the shot was opened",
      "assets/wood.png - the path counts from the chair",
      "Both - USD reports an ambiguous path",
    ],
    1, "A relative path is anchored in the layer that wrote it. Because of this an asset always finds its textures, no matter who brings it in."),
  qs("Data Exchange", 6,
    "OBJ does not store units. How does a converter know what to write in metersPerUnit?",
    [
      "From the OBJ header, as in every format",
      "From the size of the shape - USD picks the scale itself",
      "From an agreement with the supplier or the export settings",
    ],
    2, "If a format carries no units, the information must come from outside. The converter writes it explicitly, because the default metersPerUnit is 0.01."),
  qs("Data Exchange", 6,
    "A .usda file written with Out-File -Encoding utf8 in Windows PowerShell does not open: 'not a valid usda layer'. In an editor it looks fine. Why?",
    [
      "PowerShell changed the line endings to CRLF",
      "There is a BOM at the start, and #usda must come first",
      "Out-File added an EOF character at the end of the file",
    ],
    1, "Out-File -Encoding utf8 in Windows PowerShell adds a BOM (EF BB BF), and the .usda parser requires #usda 1.0 to be the first bytes. The parser accepts CRLF line endings without problems."),
  qs("Data Exchange", 6,
    "You call st.GetRootLayer().Export(\"delivery.usda\") instead of st.Export(\"delivery.usda\"). What is in the file?",
    [
      "The flattened scene, the same as after st.Export",
      "A copy of the root layer with subLayers and over",
      "Only the prims defined with def",
    ],
    1, "Layer.Export is a copy of one layer under a new name, with no composition. Only Stage.Export flattens."),

  /* ---------------- Debugging ---------------- */
  qs("Debugging", 7,
    "You suspect that the layer light.usda breaks intensity. How do you check it without touching the files?",
    [
      "stage.SetEditTarget to light.usda",
      "stage.MuteLayer(the identifier of light.usda)",
      "Remove light.usda from subLayers and save",
    ],
    1, "MuteLayer switches a layer off for the session - the value immediately shows what was below it. The files stay untouched; UnmuteLayer restores the state."),
  qs("Debugging", 7,
    "A reference points to chiar.usda (a typo). The scene opens, the prim is empty. Where in code do you find the error?",
    [
      "prim.IsValid() gives False for this prim",
      "Usd.Stage.Open throws an exception",
      "stage.GetCompositionErrors()",
    ],
    2, "A composition error does not stop the opening - the prim exists, only with no content. GetCompositionErrors() returns ErrorInvalidAssetPath with the name of the missing file."),
  qs("Debugging", 7,
    "You want to print which arcs (reference, inherits…) a prim is made of. What do you use?",
    [
      "Usd.PrimCompositionQuery(prim)",
      "attr.GetPropertyStack() on every attribute",
      "Sdf.Layer.GetPrimAtPath in every layer",
    ],
    0, "PrimCompositionQuery returns the arcs of a prim with their type (for example Pcp.ArcTypeReference) and target. GetPropertyStack says where the value of one attribute comes from, but does not show the arc structure."),
  qs("Debugging", 7,
    "You want to see what Usd.Stage.Open does, without adding prints. What do you set?",
    [
      "PXR_PLUGINPATH_NAME=USD_STAGE_OPEN",
      "TF_DEBUG=USD_STAGE_OPEN",
      "USD_DEBUG=1 before Python starts",
    ],
    1, "TF_DEBUG switches on built-in diagnostic symbols with no code change. Tf.Debug.GetDebugSymbolNames() gives the list."),
  qs("Debugging", 7,
    "You add relocates for a prim defined in the same layer (not from a reference). What happens in USD 25.08?",
    [
      "The prim moves as it would with a reference",
      "GetCompositionErrors reports a relocates error",
      "The prim disappears, the new path is empty, no errors",
    ],
    2, "Relocates moves only prims brought in by an arc. For a local prim, USD 25.08 removes it from the old path, creates nothing under the new one and reports no error."),

  /* ---------------- Composition ---------------- */
  qs("Composition", 3,
    "chair.usda inherits from class /_Style (brown). A shot references the chair and defines class \"_Style\" itself, with red. What color is the chair?",
    [
      "Brown - the inside of a reference cannot be touched",
      "Red - implied inherits works",
      "Brown - nothing points to the class in the shot",
    ],
    1, "An inherits arc from the asset is carried over (implied) into the layer stack of the shot, so USD looks for /_Style also in the shot - and that opinion is stronger than the inside of the reference."),
  qs("Composition", 3,
    "An asset specializes /_Base (roughness 0.5). A shot that references it defines class _Base with roughness 0.9. What roughness?",
    [
      "0.9 - specializes is also carried over to the shot",
      "0.5 - specializes does not reach outside the asset",
      "No value - a conflict of two classes",
    ],
    0, "Specializes behaves like inherits in this respect: a class in the shot fills the gaps in an asset that specializes the same path."),
  qs("Composition", 3,
    "In anim.usda the radius samples are at frames 1 and 10. A shot adds it as a sublayer with (offset = 100; scale = 2). Where are the samples on the stage?",
    [
      "101 and 110 - offset without scale",
      "202 and 220 - first offset, then scale",
      "102 and 120 - time x scale + offset",
    ],
    2, "The layer time is multiplied by scale and offset is added: 1 x 2 + 100 = 102, 10 x 2 + 100 = 120. The animation file stays untouched."),
  qs("Composition", 3,
    "A sublayer (offset = 100; scale = 2) moved the radius samples from frames 1 (=1) and 10 (=10) to 102 and 120. What is radius at frame 111?",
    [
      "5.5 - interpolation in scene time",
      "10.0 - the held sample from frame 110",
      "1.0 - outside the range of the layer samples",
    ],
    0, "Frame 111 is halfway between 102 and 120, so linear interpolation gives 5.5. Offset and scale apply before interpolation."),
  qs("Composition", 3,
    "After stage.SetEditTarget(stage.GetSessionLayer()) and attr.Set(99) you save the root layer and open the scene again. What value?",
    [
      "99 - the session layer is saved with the root",
      "The old one - the session layer does not go into the file",
      "99 - the edit target does not change where the write goes",
    ],
    1, "The write went to the session layer: the strongest for the session, but anonymous. Save() on the root layer does not write it, so after reopening the 99 is gone."),
  qs("Composition", 3,
    "A shot wants to move /Hero/Rig/Arm from a reference to /Hero/LeftArm, without editing the asset. Where does it write relocates?",
    [
      "On the prim: prepend relocates = @char.usda@",
      "In plugInfo.json next to the resolver",
      "In the layer metadata: relocates = {...}",
    ],
    2, "relocates is layer metadata: a map </old/path>: </new/path>. The old path disappears, and the opinions from the asset follow the prim."),

  /* ---------------- Pipeline Development ---------------- */
  qs("Pipeline Development", 7,
    "All studio tools must see the kinds from a plugin without RegisterPlugins in code. How?",
    [
      "Add the kinds to the metadata of every layer",
      "PXR_PLUGINPATH_NAME with the plugin folder",
      "Copy plugInfo.json next to every scene",
    ],
    1, "USD searches the folders in PXR_PLUGINPATH_NAME at startup. Environment configuration gives all applications the same kinds and schemas with no code changes."),
  qs("Pipeline Development", 7,
    "On Windows you give two plugin folders in PXR_PLUGINPATH_NAME. What do you separate them with?",
    [
      "a comma, as in a list",
      "a semicolon, as in PATH",
      "a colon, as on Linux",
    ],
    1, "The separator is os.pathsep: a semicolon on Windows, a colon on Linux and macOS. With two folders separated by a semicolon, USD sees the kinds from both."),
  qs("Pipeline Development", 3,
    "An animator worked at 48 fps, but did not write timeCodesPerSecond or framesPerSecond in anim.usda. The shot has timeCodesPerSecond = 48. What do you see?",
    [
      "The animation twice as slow as in the DCC",
      "The animation exactly as in the DCC",
      "The animation twice as fast as in the DCC",
    ],
    0, "A layer with neither timeCodesPerSecond nor framesPerSecond counts as 24 (without timeCodesPerSecond, USD first falls back to framesPerSecond). So USD scales its time to the shot's 48 fps: frame 48 of the shot is frame 24 of the animation. Every file with an animation should have this metadata."),
  qs("Pipeline Development", 1,
    "A script does SetVariantSelection(\"red\"), Set(color), then SetVariantSelection(\"blue\"), Set(color). Both variants look the same. Why?",
    [
      "Variant colors need separate files",
      "The write went onto the prim, not into the variant",
      "SetVariantSelection deletes the previous variant",
    ],
    1, "SetVariantSelection only selects a variant. Both Set() calls went directly onto the prim (Local), and a local opinion beats every variant. You write inside a variant with: with vset.GetVariantEditContext():."),

  /* ---------------- Content Aggregation ---------------- */
  qs("Content Aggregation", 5,
    "Traverse() does not list the children of an instance (for example /T1/Leaf). How do you walk them?",
    [
      "stage.TraverseAll(), because it has no predicate",
      "stage.Traverse(Usd.TraverseInstanceProxies())",
      "SetInstanceable(False) for the time of the loop",
    ],
    1, "The children of an instance are instance proxies - Traverse and TraverseAll do not visit them. The predicate TraverseInstanceProxies() goes inside without de-instancing."),
  qs("Content Aggregation", 4,
    "/Set (assembly) > /Set/Furniture (no kind) > /Set/Furniture/Chair (component). Is Chair a model?",
    [
      "Yes - kind component always means a model",
      "Yes, but only when Set has a payload",
      "No - Furniture with no kind breaks the hierarchy",
    ],
    2, "The model hierarchy must be unbroken: every ancestor of a model must be a group or an assembly. Furniture with no kind breaks the chain - it needs kind = group."),
  /* ================= Multiple response ("choose N") =================
   * The real exam has questions with two or three right options. All of
   * them must be picked for the point. Added at the end, so older ids stay.
   */

  /* Composition */
  qm("Composition", 3, "recall", "Which of these are composition arcs? (Choose 3)",
    ["Inherits", "Specializes", "Payloads", "Kind", "Purpose"],
    [0, 1, 2], "Inherits, Specializes and Payloads are arcs (the I, S and P of LIVERPS). Kind and purpose are metadata / an attribute - they do not compose anything."),
  qm("Composition", 3, "recall", "Which arcs are weaker than References in LIVERPS? (Choose 2)",
    ["Payloads", "Specializes", "Inherits", "Variants", "Local"],
    [0, 1], "L-I-V-E-R-P-S: after R come only P (Payloads) and S (Specializes). Local, Inherits and Variants are all stronger than References."),
  qm("Composition", 3, "scenario", "Which statements about variant sets are true? (Choose 2)",
    ["A variant selection is an opinion, so a stronger layer can override it",
     "Opinions inside an unselected variant do not reach the composed stage",
     "A prim can have only one variant set",
     "A variant cannot contain a payload"],
    [0, 1], "The selection composes like any opinion, and only the selected variant contributes. A prim can have many variant sets, and a variant can hold references and payloads (a common way to switch heavy geometry)."),
  qm("Composition", 3, "code", "Which calls author a reference on `prim`? (Choose 2)",
    ['prim.GetReferences().AddReference("asset.usd")',
     'prim.GetReferences().SetReferences([Sdf.Reference("asset.usd")])',
     'stage.GetRootLayer().subLayerPaths.append("asset.usd")',
     'prim.GetPayloads().AddPayload("asset.usd")'],
    [0, 1], "Both go through UsdReferences. subLayerPaths adds a sublayer to the layer stack (Local), and AddPayload authors a payload - a different arc."),

  /* Data Exchange */
  qm("Data Exchange", 6, "scenario", "You flatten a stage into one layer. Which statements are true? (Choose 2)",
    ["The result has no references, payloads or variant sets left",
     "Variants that were not selected are lost",
     "Time samples are averaged into default values",
     "The output must be a .usdz file"],
    [0, 1], "Flatten writes the composed result: the arcs disappear and only the selected variant survives. Time samples stay time samples, and the output can be any USD format."),
  qm("Data Exchange", 6, "scenario", "A converter must make sure other tools read the geometry at the right size and the right way up. Which stage metadata does it set? (Choose 2)",
    ["metersPerUnit", "upAxis", "timeCodesPerSecond", "documentation"],
    [0, 1], "metersPerUnit gives the scale (0.01 = centimeters), upAxis gives Y or Z up. timeCodesPerSecond is about time, documentation is only a comment."),
  qm("Data Exchange", 6, "recall", "Which statements about a .usdz package are true? (Choose 2)",
    ["It is a zip archive with no compression",
     "The first file in the archive is the root USD layer",
     "It can hold any file type, executables included",
     "Its files must be compressed with deflate"],
    [0, 1], "usdz is an uncompressed, aligned zip so files can be read in place, and the first file is the layer that opens. Only a fixed list of file types is allowed (USD layers, some image and audio formats)."),

  /* Pipeline Development */
  qm("Pipeline Development", 7, "scenario", "A script writes thousands of attributes and is slow. Which changes help? (Choose 2)",
    ["Wrap the edits in an Sdf.ChangeBlock",
     "Author at the Sdf level (layer and specs) instead of through Usd prims",
     "Call stage.Save() after every attribute",
     "Open the stage with Usd.Stage.LoadAll"],
    [0, 1], "A ChangeBlock sends one batch of change notices instead of one per edit, and Sdf authoring skips per-edit recomposition. Saving often only adds disk writes; LoadAll loads more payloads, it does not speed up writing."),
  qm("Pipeline Development", 1, "code", "Which statements about the edit target are true? (Choose 2)",
    ["It decides which layer new opinions are written to",
     "variantSet.GetVariantEditContext() makes edits go inside the selected variant",
     "Changing it changes which opinions win",
     "It is saved in the root layer"],
    [0, 1], "The edit target only says where edits go - a layer, or a variant through GetVariantEditContext(). It does not change the strength order, and it is a session setting, not data in a file."),
  qm("Pipeline Development", 7, "recall", "Which ways make USD find your plugin? (Choose 2)",
    ["Put its folder in the PXR_PLUGINPATH_NAME environment variable",
     "Call Plug.Registry().RegisterPlugins(path) before you use it",
     "Copy plugInfo.json next to the .usda file that uses it",
     "Add the plugInfo.json folder to PYTHONPATH"],
    [0, 1], "USD reads plugInfo.json from the paths in PXR_PLUGINPATH_NAME at start, or from a path you register at run time. It does not look next to scene files or on PYTHONPATH."),

  /* Data Modeling */
  qm("Data Modeling", 2, "recall", "Which are concrete (typed, instantiable) schemas? (Choose 2)",
    ["Mesh", "Xform", "Gprim", "CollectionAPI"],
    [0, 1], "Mesh and Xform can be a prim type (def Mesh). Gprim is abstract (a base class), and CollectionAPI is an applied API schema."),
  qm("Data Modeling", 1, "recall", "Which are valid primvar interpolation values? (Choose 3)",
    ["constant", "faceVarying", "vertex", "perFace", "smooth"],
    [0, 1, 2], "The valid values are constant, uniform, varying, vertex and faceVarying. Per-face data is 'uniform'; 'perFace' and 'smooth' do not exist."),
  qm("Data Modeling", 1, "recall", "Which statements about attributes and relationships are true? (Choose 2)",
    ["A relationship holds paths to prims or properties",
     "An attribute can have time samples, a relationship cannot",
     "A relationship has a value type such as float3",
     "Attributes cannot have connections"],
    [0, 1], "Relationships store targets (paths), not typed values, and they are not time-varying. Attributes have a value type and can also have connections (as in shading networks)."),

  /* Debugging */
  qm("Debugging", 7, "code", "Which calls help you see where an attribute value comes from? (Choose 2)",
    ["attr.GetResolveInfo()", "attr.GetPropertyStack()", "stage.Reload()", "layer.Clear()"],
    [0, 1], "GetResolveInfo() tells you the source of the value (default, time samples, fallback...), GetPropertyStack() lists every spec with an opinion, strongest first. Reload and Clear change the data."),
  qm("Debugging", 7, "code", "Which turn on Tf debug output? (Choose 2)",
    ["Set the TF_DEBUG environment variable, e.g. TF_DEBUG=PCP_PRIM_INDEX",
     'Tf.Debug.SetDebugSymbolsByName("PCP_*", True)',
     "Set USD_LOG_LEVEL=debug",
     "Usd.Stage.SetDebug(True)"],
    [0, 1], "Tf debug codes are switched on with the TF_DEBUG variable before start, or from code with Tf.Debug. The other two do not exist."),
  qm("Debugging", 7, "scenario", "A referenced asset does not show up on the stage. Which are likely causes? (Choose 3)",
    ["The asset path does not resolve",
     "The referenced layer has no defaultPrim and the reference names no prim",
     "The prim path in the reference points to a prim that does not exist",
     "The asset is .usda instead of .usdc",
     "References are weaker than payloads"],
    [0, 1, 2], "All three are composition errors - stage.GetCompositionErrors() reports them. The file format does not matter, and references are in fact stronger than payloads."),

  /* Content Aggregation */
  qm("Content Aggregation", 5, "scenario", "Which statements about native instancing (instanceable = true) are true? (Choose 2)",
    ["Instances with the same composition share one prototype",
     "You cannot author edits on the prims under an instance (instance proxies)",
     "Each instance can have its own overrides inside the instanced subtree",
     "instanceable works only together with a PointInstancer"],
    [0, 1], "Instances share a prototype, so the subtree is read-only through instance proxies. To change one, override on the instance prim itself or make it not instanceable. Native instancing and PointInstancer are separate systems."),
  qm("Content Aggregation", 4, "recall", "Which kinds can contain other models? (Choose 2)",
    ["group", "assembly", "component", "subcomponent"],
    [0, 1], "group and assembly are the model kinds that hold models. A component is a leaf model - it cannot contain other models; subcomponent marks a part inside a component."),

  /* Visualization */
  qm("Visualization", 2, "recall", "Which are valid values of the purpose attribute? (Choose 3)",
    ["render", "proxy", "guide", "hidden", "preview"],
    [0, 1, 2], "purpose is default, render, proxy or guide. For hiding you use visibility (invisible), and 'preview' is not a purpose."),
  qm("Visualization", 2, "recall", "Which statements about UsdPreviewSurface are true? (Choose 2)",
    ["It is the portable material most viewers and renderers can read",
     "It reads textures through UsdUVTexture shader nodes",
     "It has a subsurface scattering model",
     "It replaces MaterialX"],
    [0, 1], "UsdPreviewSurface is a small, portable surface with textures through UsdUVTexture. It has no subsurface, and it lives next to MaterialX, not in its place."),

  /* Customizing USD */
  qm("Customizing USD", 7, "recall", "Which are jobs of an asset resolver (ArResolver)? (Choose 3)",
    ["Turn an asset path into a resolved path",
     "Make an identifier from a relative path and its anchor",
     "Open the resolved asset for reading",
     "Compose layers in LIVERPS order",
     "Choose variant fallbacks"],
    [0, 1, 2], "Resolve, CreateIdentifier and OpenAsset are core ArResolver methods. Composition (Pcp) and variant fallbacks are not the resolver's job."),
  qm("Customizing USD", 7, "recall", "Which statements about a codeless schema are true? (Choose 2)",
    ["It needs no C++ build: plugInfo.json and generatedSchema.usda are enough",
     "You generate it with usdGenSchema and skipCodeGeneration = true",
     "It cannot be used from Python",
     "It changes the LIVERPS strength order"],
    [0, 1], "With skipCodeGeneration usdGenSchema writes only the schema files, which USD loads at run time. You use it through the generic API (also in Python); schemas never change composition strength."),

  /* Customizing USD - checked on USD 25.08 */
  qs("Customizing USD", 7,
    "You register a codeless schema made by usdGenSchema. ApplyAPI and HasAPI return True, but the schema's attribute returns None instead of its default value. What is the most likely cause?",
    [
      "plugInfo.json still has the @PLUG_INFO_ROOT@ / @PLUG_INFO_RESOURCE_PATH@ placeholders, so generatedSchema.usda is not found",
      "A codeless schema cannot have default values - only compiled schemas can",
      "Default values appear only after the stage is saved and opened again",
    ],
    0, "usdGenSchema writes plugInfo.json for a build system, which fills in the placeholders. Without that, the type registers but the prim definition is empty. Set Root and ResourcePath to \".\" and LibraryPath to \"\" - then the default comes from the schema."),

  /* Debugging - profiling and diagnostics, checked on USD 25.08 */
  qs("Debugging", 7,
    "A tool opens a shot with Usd.Stage.LoadNone. The shot has 50 props, each a payload. stage.Traverse() returns only /World. Why?",
    [
      "Traverse() skips prims whose payload is not loaded - TraverseAll() still sees the 50 props",
      "LoadNone deletes the payload prims from the stage",
      "Traverse() returns only prims with a kind",
    ],
    0, "The default Traverse() predicate includes 'is loaded'. With LoadNone the payload prims exist (TraverseAll finds them), but their contents are not composed. In the chapter's Run step: 1 prim with Traverse, 51 with TraverseAll, 1051 with LoadAll."),
  qm("Debugging", 7, "scenario",
    "Which edits make USD recompose a subtree (a resync), not only report a changed value? (Choose 2)",
    ["Loading a payload with stage.Load(path)",
     "Adding a reference to a prim",
     "Setting a new default value on an attribute",
     "Setting a time sample on an attribute"],
    [0, 1], "Loading a payload and adding a reference change what the prim is made of, so USD recomposes it (GetResyncedPaths). A new value or time sample is an info-only change (GetChangedInfoOnlyPaths) - much cheaper."),
  qc("Debugging", 7,
    `with Sdf.ChangeBlock():
    for prim in props:          # 10 prims
        prim.GetAttribute("weight").Set(2.0)`,
    "How many Usd.Notice.ObjectsChanged notices does this send?",
    ["10 - one per edit", "1 - with 10 changed paths", "0 - a ChangeBlock sends no notices"],
    1, "A ChangeBlock collects the edits and sends one notice at the end, with all 10 paths in it. Without the block you get 10 notices, and every listener (Hydra, usdview) reacts 10 times."),
  qs("Debugging", 7,
    "A publish script wraps Usd.Stage.Open in Tf.Error.Mark(). The scene has a reference to a file that does not exist, but the mark stays clean. Why, and what helps?",
    [
      "A missing reference is a warning, not an error - collect warnings with UsdUtils.CoalescingDiagnosticDelegate",
      "Tf.Error.Mark only works in C++, never in Python",
      "Missing references are reported only when you save the stage",
    ],
    0, "Composition problems are reported as warnings, so the error mark has nothing in it. A diagnostic delegate receives warnings too: CoalescingDiagnosticDelegate collects them, and the script can report them or fail the publish. (stage.GetCompositionErrors() also lists them.)"),
  q("Debugging", 7, "In a Trace report, a function shows 28 ms inclusive and 1 ms exclusive. What does it mean?",
    ["It spent 28 ms in itself and 1 ms in what it calls",
     "Most of the 28 ms is spent in the functions it calls, only 1 ms in its own code",
     "It was called 28 times, 1 time on the main thread"],
    1, "Inclusive = the function plus everything it calls; exclusive = its own code only. Follow the tree down to where a large inclusive time becomes a large exclusive time - that is where the work is."),
  q("Debugging", 7, "How do you trace a whole USD program without changing its code?",
    ["Set PXR_ENABLE_GLOBAL_TRACE=1 - the collector is on from the start, and the report prints at exit",
     "Set TF_DEBUG=TRACE",
     "Start the program with usdview --trace"],
    0, "PXR_ENABLE_GLOBAL_TRACE turns on the Trace collector when the process starts. TF_DEBUG switches on debug messages, not timing."),
  qs("Debugging", 7,
    "On Windows, a script calls Tf.MallocTag.Initialize() and opens a big stage. Tf.MallocTag.GetTotalBytes() returns 0. What is the most likely explanation?",
    [
      "TfMallocTag needs allocator hooks that this build does not have - Initialize() returned False",
      "The stage really uses no memory until the first render",
      "GetTotalBytes counts only memory freed since Initialize",
    ],
    0, "TfMallocTag hooks the memory allocator, and must start before the memory you measure is allocated. On Windows with USD 25.08 Initialize() returns False and the counts stay 0 - check the return value before you trust the numbers."),

  /* Customizing USD - compiled plugins, checked on USD 25.08 with the package's example plugins */
  qs("Customizing USD", 7,
    "You set PXR_PLUGINPATH_NAME to share/usd/examples/plugin. Each plugin there has its own folder with resources/plugInfo.json. USD prints no warning, but the plugins do not work. Why?",
    [
      "USD does not search subfolders - list each folder that holds a plugInfo.json, e.g. .../usdResolverExample/resources",
      "Example plugins work only inside usdview",
      "PXR_PLUGINPATH_NAME accepts only one folder",
    ],
    0, "Plug reads plugInfo.json only from the folders you list. The parent folder has none, so nothing registers - silently. Several folders are fine: separate them with ; on Windows and : on Linux and macOS."),
  qs("Customizing USD", 7,
    "A resolver plugin built for USD 25.08 does not load in a newer USD version. Why?",
    [
      "Its DLL calls USD through versioned C++ names (pxrInternal_v0_25_8__pxrReserved__), which do not exist in another version - build it again for each USD version",
      "plugInfo.json must name the USD version, and it says 25.08",
      "Resolvers are disabled in newer versions",
    ],
    0, "pxr.h puts all of USD in a namespace with the version in its name (PXR_VERSION 2508 -> pxrInternal_v0_25_8__pxrReserved__). A compiled plugin links to those exact names, so it works only with the USD it was built against."),
  qm("Customizing USD", 7, "recall",
    "Which extensions need compiled C++ code (a library plugin), not only text files? (Choose 2)",
    ["A custom asset resolver (ArResolver)", "A file format plugin (SdfFileFormat)", "A custom kind", "A codeless schema", "A variant fallback"],
    [0, 1], "Resolvers and file formats are C++ classes in a DLL (\"Type\": \"library\" in plugInfo.json). Custom kinds, codeless schemas and variant fallbacks are only plugInfo.json and .usda files."),
  qs("Customizing USD", 7,
    "A shot references @asset:Chair/{$VERSION}/Chair.usda@ through a custom resolver, which takes the version from a versions.json context. The stage is open; you change the version in the file. How does the open stage get the new version?",
    [
      "Ar.GetResolver().RefreshContext(stage.GetPathResolverContext())",
      "stage.Reload() on the root layer only - the context cannot change",
      "It is impossible - you must close and open the stage again",
    ],
    0, "RefreshContext tells the resolver that the context changed; USD then re-resolves the asset paths of stages that use it. In the chapter's Run step the open stage goes from version 2 (95) to version 1 (80) with no reopen."),
  q("Customizing USD", 7,
    "The example resolver resolves asset:Chair/{$VERSION}/Chair.usda to asset:Chair/2/Chair.usda. What does this show?",
    ["The resolver failed - a resolved path must be a file path",
     "A resolved path does not have to be a file path; the resolver's OpenAsset turns it into data",
     "Version 2 is stored inside the shot file"],
    1, "Resolve only gives a name the resolver understands. OpenAsset then reads it - from disk here, but it could just as well be a database or a server."),
  qs("Customizing USD", 7,
    "A scene has a payload to @anon:dummy:cubes.usddancingcubesexample@ and the parameters in Usd_DCE_Params metadata. You change perSide from 15 to 3. What happens?",
    [
      "The file format plugin builds a new layer in memory from the new arguments: 27 cubes instead of 3375",
      "Nothing - the payload layer was written to disk at the first open",
      "USD reports an error, because an anonymous layer cannot be a payload",
    ],
    0, "The metadata is passed to the plugin as file format arguments (they appear in the layer identifier after SDF_FORMAT_ARGS:). New arguments mean a new layer, made in memory; nothing is on disk."),
  q("Customizing USD", 7, "How is a Hydra scene index plugin registered?",
    ["In plugInfo.json with the base HdSceneIndexPlugin; loadWithRenderer says for which renderer it loads",
     "With a Python class derived from Hd.SceneIndex",
     "In the scene, with a sceneIndex attribute on the root prim"],
    0, "A scene index plugin is C++ in a library plugin. In USD 25.08 Storm registers ten of its own this way, and there are no Python bindings for Hydra scene indices."),
  qs("Customizing USD", 7,
    "A script does `from pxr import Usd`, then sets os.environ[\"USD_RESOLVER_EXAMPLE_ASSET_DIR\"], then opens a stage. The resolver ignores the folder. Why?",
    [
      "USD reads such settings once - set them before importing pxr (or before the process starts)",
      "os.environ never reaches C++ libraries on Windows",
      "Resolver settings can be set only in plugInfo.json",
    ],
    0, "Set before the import, the same line works - the Run step does exactly that. USD even prints a banner when a setting differs from its default, so you can see it was read."),

  /* UsdValidation - checked on USD 25.08 */
  qc("Debugging", 6,
    `v = registry.GetOrLoadValidatorByName(
    "usdShadeValidators:MaterialBindingApiAppliedValidator")
print(len(v.Validate(stage)))`,
    "/Crate/Box has a material:binding but no MaterialBindingAPI. The script prints 0. Why?",
    [
      "It is a prim validator - Validate(stage) has no prim to check. Pass the prim, or run it in a ValidationContext, which walks the stage",
      "The validator runs only on .usdc files",
      "Validation results appear only after stage.Save()",
    ],
    0, "A validator checks only the object you give it. Validate(stage.GetPrimAtPath('/Crate/Box')) returns 1 error. A ValidationContext calls stage validators on the stage and prim validators on every prim."),
  q("Data Exchange", 6, "What does plain `usdchecker asset.usda` run in USD 25.08?",
    ["The old rule list (UsdUtils.ComplianceChecker); --useNewValidationFramework runs UsdValidation",
     "UsdValidation with all registered validators",
     "Only a syntax check of the .usda file"],
    0, "In 25.08 the new framework is opt-in. With --useNewValidationFramework usdchecker prints full error names (plugin:Validator.ErrorName) and gets --variantSets / --variants."),
  qs("Data Exchange", 6,
    "An asset references @./lid.usda@</Lidd>, a prim that does not exist. Plain usdchecker reports the missing metadata but says nothing about the reference. Which check finds it?",
    [
      "usdchecker --useNewValidationFramework - the core validator usdValidation:CompositionErrorTest",
      "None - a missing prim in a reference is not an error",
      "usdchecker --arkit",
    ],
    0, "In 25.08 the old rule list does not report this composition error; the new framework's CompositionErrorTest does (and stage.GetCompositionErrors() lists it too)."),
  qm("Debugging", 6, "recall", "What does a UsdValidation.ValidationError give you? (Choose 2)",
    ["A full identifier such as usdGeomValidators:StageMetadataChecker.MissingUpAxisMetadata",
     "The sites - the prims, properties or layers where the problem is",
     "A fixer that repairs the problem automatically",
     "The line number in the .usda file"],
    [0, 1], "GetIdentifier() and GetSites() (plus GetType() and GetMessage()). In 25.08 there are no fixers, and sites point to scene objects, not text lines."),
  qc("Debugging", 6,
    `ctx = UsdValidation.ValidationContext(["UsdGeomValidators"])`,
    "This line raises a TypeError (cannot convert 'UsdGeomValidators' to TfType). What is wrong?",
    ["A plain list is read as schema types - pass keywords by name: ValidationContext(keywords=[\"UsdGeomValidators\"])",
     "Keywords must be lower case",
     "UsdGeom has no validators"],
    0, "The context can be built from validators, keywords, plugins or schema types. With keywords=..., it runs that group - for UsdGeom, the stage metadata checks."),
  q("Data Exchange", 6, "A validation run on a crate reports MissingUpAxisMetadata with the site `/`. What does `/` mean?",
    ["The pseudo-root - the problem belongs to the stage (its root layer metadata), not to one prim",
     "The first prim of the file",
     "An error in the site itself - the path is empty"],
    0, "Stage-level checks such as metersPerUnit and upAxis report the pseudo-root. Prim-level errors point to their prim, for example /Crate/Box."),
  q("Data Exchange", 6, "UsdValidation in USD 25.08 reports four errors on an asset. How are they fixed?",
    ["By your own code (or by hand) - 25.08 has no fixers, it only finds problems",
     "context.Fix(stage) repairs them",
     "usdchecker --fix rewrites the file"],
    0, "In 25.08 there is no fixer class in Python or C++. The publish loop is: validate, fix in code, validate again - the Run step does exactly that, and the second run reports nothing."),

];

/* --- bank statistics ---------------------------------------------------- */
export const BANK_BY_TOPIC = QUIZ_BANK.reduce(
  (acc, qq) => {
    acc[qq.topic] = (acc[qq.topic] ?? 0) + 1;
    return acc;
  },
  {} as Record<ExamTopic, number>,
);

export const SCENARIO_COUNT = QUIZ_BANK.filter((x) => x.kind === "scenario").length;
export const CODE_COUNT = QUIZ_BANK.filter((x) => x.kind === "code").length;
export const RECALL_COUNT = QUIZ_BANK.length - SCENARIO_COUNT - CODE_COUNT;

export const MULTI_COUNT = QUIZ_BANK.filter(isMulti).length;

/** The pool of pxr code questions - for the code drill. */
export const CODE_QUESTIONS = QUIZ_BANK.filter((x) => x.kind === "code");

/** Questions by id (for "review your mistakes"). Skips unknown ids. */
export function getQuestionsByIds(ids: string[]): Question[] {
  const map = new Map(QUIZ_BANK.map((qq) => [qq.id, qq]));
  return ids.map((id) => map.get(id)).filter((qq): qq is Question => !!qq);
}

/**
 * Draws `count` questions with a mix close to the blueprint weights. If a topic
 * has too few questions, it fills up from the rest of the pool. The result is shuffled.
 * With `history` (question ids of recent exams, newest first) it takes the
 * questions you saw least recently first, so exams repeat as little as the pool allows.
 */
export function sampleWeighted(count: number, history: readonly string[][] = []): Question[] {
  const topics = Object.keys(EXAM_WEIGHTS) as ExamTopic[];
  const byTopic = new Map<ExamTopic, Question[]>();
  topics.forEach((t) => byTopic.set(t, shuffle(QUIZ_BANK.filter((x) => x.topic === t))));

  const picked: Question[] = [];
  topics.forEach((t) => {
    const target = Math.round((EXAM_WEIGHTS[t] / 100) * count);
    picked.push(...freshFirst(byTopic.get(t)!, history).slice(0, target));
  });

  // fill up or cut to count
  if (picked.length < count) {
    const used = new Set(picked.map((p) => p.id));
    const rest = freshFirst(shuffle(QUIZ_BANK.filter((x) => !used.has(x.id))), history);
    picked.push(...rest.slice(0, count - picked.length));
  }
  return shuffle(picked).slice(0, count);
}

/**
 * Orders a shuffled pool so the questions you saw least recently come first:
 * never seen in `history`, then seen only in the oldest exam, ... and the
 * questions of the last exam at the end. The random order stays inside each group.
 * `history` = question ids of recent exams, newest first.
 */
function freshFirst(pool: Question[], history: readonly string[][]): Question[] {
  if (history.length === 0) return pool;
  const lastSeen = new Map<string, number>(); // id -> index of the newest exam that had it
  for (let e = history.length - 1; e >= 0; e--) for (const id of history[e]) lastSeen.set(id, e);
  const rank = (qq: Question) => lastSeen.get(qq.id) ?? history.length; // higher = staler = first
  return [...pool].sort((a, b) => rank(b) - rank(a)); // stable sort keeps the shuffle inside a group
}
