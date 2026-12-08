import ContextMenuModule from 'table-js/lib/features/context-menu';
import ContextMenuKeyboardModule from 'dmn-js-shared/lib/features/context-menu-keyboard';
import DebounceInputModule from 'dmn-js-shared/lib/features/debounce-input';

import BoxedContextEditor from './BoxedContextEditor';
import BoxedContextVariableProvider from './BoxedContextVariableProvider';
import {
  BoxedContextEditorComponentProvider
} from './components/BoxedContextEditorComponent';
import { EntryEditorProvider } from './components/EntryEditor';
import { EntryMenuProvider } from './components/EntryMenu';

export default {
  __init__: [
    'boxedContext',
    'boxedContextComponent',
    'boxedContextVariableProvider',
    'entryEditorComponent',
    'entryMenuComponent'
  ],
  __depends__: [ ContextMenuModule, ContextMenuKeyboardModule, DebounceInputModule ],
  boxedContext: [ 'type', BoxedContextEditor ],
  boxedContextComponent: [ 'type', BoxedContextEditorComponentProvider ],
  boxedContextVariableProvider: [ 'type', BoxedContextVariableProvider ],
  entryEditorComponent: [ 'type', EntryEditorProvider ],
  entryMenuComponent: [ 'type', EntryMenuProvider ]
};
