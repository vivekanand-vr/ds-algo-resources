"use client";

import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import { EditorState, Compartment } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { indentUnit } from "@codemirror/language";
import { indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";

interface CppEditorProps {
  initialValue: string;
  onChange?: (value: string) => void;
  onSave?: () => void;
  dark: boolean;
  fontSize: number;
  readOnly?: boolean;
}

const baseTheme = EditorView.theme({
  "&": { backgroundColor: "transparent", height: "100%" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none" },
  ".cm-content": { paddingBottom: "40vh" },
  ".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--accent) 8%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--accent)" },
});

/** CodeMirror 6 with C++ highlighting, auto-indent, brackets and search. */
export default function CppEditor({ initialValue, onChange, onSave, dark, fontSize, readOnly = false }: CppEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const themeSlot = useRef(new Compartment());
  const fontSlot = useRef(new Compartment());
  const handlers = useRef({ onChange, onSave });

  useEffect(() => {
    handlers.current = { onChange, onSave };
  }, [onChange, onSave]);

  useEffect(() => {
    if (!host.current) return;
    const state = EditorState.create({
      doc: initialValue,
      extensions: [
        basicSetup,
        cpp(),
        indentUnit.of("    "),
        keymap.of([
          indentWithTab,
          {
            key: "Mod-s",
            preventDefault: true,
            run: () => {
              handlers.current.onSave?.();
              return true;
            },
          },
        ]),
        baseTheme,
        themeSlot.current.of(dark ? oneDark : []),
        fontSlot.current.of(EditorView.theme({ "&": { fontSize: `${fontSize}px` } })),
        EditorState.readOnly.of(readOnly),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) handlers.current.onChange?.(update.state.doc.toString());
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // The editor is created once per mount; parents remount it (key) to replace the document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: themeSlot.current.reconfigure(dark ? oneDark : []) });
  }, [dark]);

  useEffect(() => {
    view.current?.dispatch({ effects: fontSlot.current.reconfigure(EditorView.theme({ "&": { fontSize: `${fontSize}px` } })) });
  }, [fontSize]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden [&_.cm-editor]:h-full" />;
}
