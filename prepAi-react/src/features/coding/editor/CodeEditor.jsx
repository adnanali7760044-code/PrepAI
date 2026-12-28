import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  crosshairCursor,
  drawSelection,
  dropCursor,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, foldGutter, foldKeymap, indentOnInput, indentUnit } from "@codemirror/language";
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";

import { builtinHighlighter, editorChrome, syntax } from "./editorTheme";

function languageExtensions(language) {
  switch (language) {
    case "Python":
      return [python(), indentUnit.of("    "), builtinHighlighter("Python")];
    case "C":
      return [cpp(), indentUnit.of("    "), builtinHighlighter("C")];
    case "C++":
      return [cpp(), indentUnit.of("    "), builtinHighlighter("C++")];
    case "Java":
      return [java(), indentUnit.of("    "), builtinHighlighter("Java")];
    case "JavaScript":
      return [javascript(), indentUnit.of("  "), builtinHighlighter("JavaScript")];
    default:
      return [];
  }
}

// CodeMirror 6 editor: black background, line numbers, bracket matching,
// auto-indent, auto-closing brackets, search (Ctrl+F) and undo history.
// Tab indents; Esc then Tab moves focus out (keyboard accessibility).
export default function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  minHeight = 360,
  maxHeight,
  ariaLabel = "Code editor",
}) {
  const host = useRef(null);
  const view = useRef(null);
  const languageSlot = useRef(new Compartment());
  const readOnlySlot = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  // Texts sent to the page that haven't come back as `value` yet.
  const sent = useRef([]);
  const replacing = useRef(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Create the editor once.
  useEffect(() => {
    const state = EditorState.create({
      doc: value || "",
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        foldGutter(),
        drawSelection(),
        dropCursor(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        syntax,
        bracketMatching(),
        closeBrackets(),
        autocompletion({ activateOnTyping: true }),
        rectangularSelection(),
        crosshairCursor(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        EditorState.tabSize.of(4),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          indentWithTab,
        ]),
        editorChrome,
        EditorView.contentAttributes.of({ "aria-label": ariaLabel, spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
        languageSlot.current.of(languageExtensions(language)),
        readOnlySlot.current.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged || replacing.current) return;
          const text = update.state.doc.toString();
          sent.current.push(text);
          onChangeRef.current?.(text);
        }),
      ],
    });

    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // Created once; later changes go through the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch language (highlighting, indentation, built-ins).
  useEffect(() => {
    view.current?.dispatch({ effects: languageSlot.current.reconfigure(languageExtensions(language)) });
  }, [language]);

  useEffect(() => {
    view.current?.dispatch({
      effects: readOnlySlot.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
    });
  }, [readOnly]);

  // Replace the text when it changes from outside (Reset, Clear, loading).
  useEffect(() => {
    const current = view.current;
    if (!current) return;
    const next = value || "";
    // While someone types fast, `value` can be a moment behind the editor. That
    // is the editor's own older text coming back, so it must not replace newer typing.
    const echo = sent.current.indexOf(next);
    if (echo !== -1) {
      sent.current.splice(0, echo + 1);
      return;
    }
    sent.current = [];
    const text = current.state.doc.toString();
    if (next === text) return;
    replacing.current = true;
    current.dispatch({ changes: { from: 0, to: text.length, insert: next } });
    replacing.current = false;
  }, [value]);

  return (
    <Box
      ref={host}
      className="prepai-mono"
      sx={{
        height: "100%",
        minHeight,
        maxHeight,
        overflow: "hidden",
        bgcolor: "#000000",
        "& .cm-editor": { height: "100%", minHeight },
        "& .cm-scroller": { overflow: "auto", maxHeight },
      }}
    />
  );
}
