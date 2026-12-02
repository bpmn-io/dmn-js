import ContextMenu from './ContextMenu';
import EditorActions from '../editor-actions';
import TableContextMenu from 'table-js/lib/features/context-menu';
import ModelingRules from '../rules';
import ContextMenuCloseBehavior from './ContextMenuCloseBehavior';
import ContextMenuKeyboardModule from 'dmn-js-shared/lib/features/context-menu-keyboard';

export default {
  __depends__: [
    EditorActions,
    TableContextMenu,
    ContextMenuKeyboardModule,
    ModelingRules
  ],
  __init__: [
    'decisionTableContextMenu',
    'contextMenuCloseBehavior'
  ],
  decisionTableContextMenu: [ 'type', ContextMenu ],
  contextMenuCloseBehavior: [ 'type', ContextMenuCloseBehavior ]
};