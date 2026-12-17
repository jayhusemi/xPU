import {EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection} from '@codemirror/view';
import {EditorState} from '@codemirror/state';
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands';
import {bracketMatching, indentOnInput, indentUnit, syntaxHighlighting, HighlightStyle} from '@codemirror/language';
import {tags as t} from '@lezer/highlight';
import {cpp} from '@codemirror/lang-cpp';

const highlights = HighlightStyle.define([
  {tag:[t.keyword,t.modifier,t.operatorKeyword],color:'#efa985'},
  {tag:[t.className,t.typeName,t.standard(t.variableName)],color:'#8cdbca'},
  {tag:[t.function(t.variableName),t.function(t.propertyName)],color:'#f7d895'},
  {tag:[t.number,t.bool,t.null],color:'#deb4ec'},
  {tag:[t.string,t.character],color:'#bddd9c'},
  {tag:[t.comment],color:'#95aaa6'},
  {tag:[t.meta,t.processingInstruction],color:'#a7bbf7'},
]);
export function editor(parent, doc, readOnly, changed) {
  return new EditorView({parent, doc, extensions:[
    cpp(), lineNumbers(), history(), drawSelection(), highlightActiveLine(), bracketMatching(),
    indentOnInput(), indentUnit.of('    '), syntaxHighlighting(highlights),
    EditorView.lineWrapping, EditorView.darkTheme.of(true),
    EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({'aria-label':readOnly?'Reference solution':'C++ code', tabindex:'0'}),
    keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
    EditorView.updateListener.of(u => {
      if (u.docChanged && !readOnly) changed(u.state.doc.toString());
    }),
  ]});
}
