import { EditorView, Decoration, MatchDecorator, ViewPlugin } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting, syntaxTree } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

// Syntax colours (inside the editor only; the rest of PrepAI stays chrome).
export const SYNTAX = {
  keyword: "#C792EA", // purple / magenta
  func: "#82AAFF", // blue
  variable: "#E6EDF3", // neutral white
  property: "#B4CCE6", // light blue
  string: "#C3E88D", // green
  number: "#F78C6C", // orange
  comment: "#6E7681", // muted grey
  type: "#FFCB6B", // yellow
  operator: "#B0B7C3", // light grey
  punctuation: "#8B949E",
  builtin: "#FF8FB1", // distinct accent for built-in functions
  constant: "#F78C6C",
};

export const highlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.modifier, t.self], color: SYNTAX.keyword },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.function(t.definition(t.variableName)), t.macroName], color: SYNTAX.func },
  { tag: [t.definition(t.function(t.variableName))], color: SYNTAX.func },
  { tag: [t.variableName, t.definition(t.variableName), t.local(t.variableName)], color: SYNTAX.variable },
  { tag: [t.propertyName, t.definition(t.propertyName), t.attributeName], color: SYNTAX.property },
  { tag: [t.string, t.special(t.string), t.character, t.docString, t.regexp], color: SYNTAX.string },
  { tag: [t.number, t.integer, t.float], color: SYNTAX.number },
  { tag: [t.bool, t.null, t.atom, t.constant(t.variableName)], color: SYNTAX.constant },
  { tag: [t.lineComment, t.blockComment, t.comment, t.docComment], color: SYNTAX.comment, fontStyle: "italic" },
  { tag: [t.typeName, t.className, t.namespace, t.definition(t.typeName), t.standard(t.typeName)], color: SYNTAX.type },
  { tag: [t.operator, t.arithmeticOperator, t.logicOperator, t.compareOperator, t.updateOperator, t.bitwiseOperator, t.definitionOperator, t.derefOperator], color: SYNTAX.operator },
  { tag: [t.punctuation, t.separator, t.bracket, t.paren, t.brace, t.squareBracket, t.angleBracket], color: SYNTAX.punctuation },
  { tag: [t.processingInstruction, t.meta, t.annotation], color: SYNTAX.keyword },
  { tag: t.standard(t.variableName), color: SYNTAX.builtin },
  { tag: t.invalid, color: "#FF6B6B" },
]);

// Built-in functions and library names, per language. The grammars treat these
// as ordinary names, so they're marked separately (never inside strings or comments).
const BUILTINS = {
  Python: ["print", "input", "len", "range", "int", "str", "float", "list", "dict", "set", "tuple", "map", "filter", "sum", "min", "max", "abs", "sorted", "reversed", "enumerate", "zip", "open", "round", "pow", "any", "all", "isinstance", "type", "ord", "chr", "bool", "divmod", "hash", "iter", "next", "super", "object"],
  C: ["printf", "scanf", "malloc", "calloc", "realloc", "free", "strlen", "strcpy", "strcmp", "strcat", "memset", "memcpy", "puts", "gets", "getchar", "putchar", "fgets", "sprintf", "abs", "sqrt", "pow", "qsort", "exit"],
  "C++": ["cout", "cin", "cerr", "endl", "std", "vector", "string", "map", "unordered_map", "set", "unordered_set", "pair", "queue", "stack", "deque", "priority_queue", "sort", "reverse", "min", "max", "swap", "make_pair", "push_back", "begin", "end", "getline", "printf", "scanf", "accumulate", "lower_bound", "upper_bound"],
  Java: ["System", "out", "println", "print", "printf", "Math", "String", "Integer", "Long", "Double", "Arrays", "Collections", "List", "ArrayList", "Map", "HashMap", "Set", "HashSet", "Scanner", "BufferedReader", "InputStreamReader", "StringBuilder", "Character"],
  JavaScript: ["console", "log", "Math", "JSON", "parseInt", "parseFloat", "Number", "String", "Array", "Object", "Map", "Set", "require", "process", "Promise", "setTimeout", "isNaN"],
};

const builtinMark = Decoration.mark({ class: "cm-builtin" });

export function builtinHighlighter(language) {
  const words = BUILTINS[language] || [];
  if (!words.length) return [];

  const matcher = new MatchDecorator({
    regexp: new RegExp(`\\b(?:${words.join("|")})\\b`, "g"),
    decorate(add, from, to, match, view) {
      const node = syntaxTree(view.state).resolveInner(from, 1);
      if (/String|Comment|Char/i.test(node.name)) return;
      add(from, to, builtinMark);
    },
  });

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = matcher.createDeco(view);
      }
      update(update) {
        this.decorations = matcher.updateDeco(update, this.decorations);
      }
    },
    { decorations: (plugin) => plugin.decorations }
  );
}

// Pure-black editor surface with clean gutters, a white cursor and a
// visible selection.
export const editorChrome = EditorView.theme(
  {
    "&": {
      backgroundColor: "#000000",
      color: SYNTAX.variable,
      height: "100%",
      fontSize: "14.5px",
    },
    ".cm-scroller": {
      fontFamily: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
      lineHeight: "1.65",
    },
    ".cm-content": { caretColor: "#FFFFFF", padding: "14px 0" },
    ".cm-line": { padding: "0 16px 0 6px" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#FFFFFF", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "rgba(130, 170, 255, 0.28) !important",
    },
    ".cm-gutters": {
      backgroundColor: "#000000",
      color: "#4B5263",
      border: "none",
      borderRight: "1px solid rgba(255,255,255,0.06)",
    },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 14px", minWidth: "36px" },
    ".cm-activeLine": { backgroundColor: "rgba(255,255,255,0.04)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#C7CDD5" },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": {
      backgroundColor: "rgba(255,255,255,0.12)",
      outline: "1px solid rgba(255,255,255,0.35)",
      color: "#FFFFFF !important",
    },
    ".cm-selectionMatch": { backgroundColor: "rgba(255,255,255,0.08)" },
    ".cm-foldPlaceholder": { backgroundColor: "#16181C", border: "1px solid #2A2D33", color: "#A1A1AA" },
    ".cm-tooltip": { backgroundColor: "#0E0F12", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px" },
    ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "rgba(130,170,255,0.22)", color: "#FFFFFF" },
    ".cm-panels": { backgroundColor: "#0B0B0D", color: "#E6EDF3" },
    ".cm-builtin, .cm-builtin *": { color: `${SYNTAX.builtin} !important` },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true }
);

export const syntax = syntaxHighlighting(highlightStyle);
