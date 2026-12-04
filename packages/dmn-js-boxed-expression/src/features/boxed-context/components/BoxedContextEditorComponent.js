import { Component } from 'inferno';

import { is } from 'dmn-js-shared/lib/util/ModelUtil';

import { ExpressionTypeSelect } from '../../../components/ExpressionTypeSelect';
import { withChangeSupport } from '../../../util/withChangeSupport';

const ENTRY_TYPES = [
  'dmn:LiteralExpression',
  'dmn:Context'
];

export class BoxedContextEditorComponentProvider {
  static $inject = [ 'components' ];

  constructor(components) {
    components.onGetComponent('expression', ({ expression }) => {
      if (is(expression, 'dmn:Context')) {
        return BoxedContextEditorComponent;
      }
    });
  }
}

class _BoxedContextEditorComponent extends Component {
  constructor(props, context) {
    super(props, context);

    this._boxedContext = context.injector.get('boxedContext');
    this._contextMenu = context.injector.get('contextMenu');
    this._translate = context.injector.get('translate');

    this.state = {
      drop: null
    };
  }

  openResultMenu = event => {

    // the row of the innermost entry handles the event
    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();

    this._contextMenu.open({ x: event.pageX, y: event.pageY }, {
      contextMenuType: 'context-entry-menu',
      context: this.props.expression
    });
  };

  // entries move within their context only; drag events of nested contexts
  // bubble up to the context the dragged entry belongs to
  onDragOver = event => {
    const target = this._getDropTarget(event);

    if (!target) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const { drop } = this.state;

    if (!drop || drop.index !== target.index || drop.position !== target.position) {
      this.setState({ drop: target });
    }
  };

  onDragLeave = event => {
    if (this.state.drop && !this._tbody.contains(event.relatedTarget)) {
      this.setState({ drop: null });
    }
  };

  onDrop = event => {
    const target = this._getDropTarget(event);

    if (!target) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const boxedContext = this._boxedContext;
    const draggedEntry = boxedContext.getDraggedEntry();

    const entries = this._getEntries();
    const otherEntries = entries.filter(entry => entry !== draggedEntry);
    const targetEntry = entries[target.index];

    const index = targetEntry
      ? otherEntries.indexOf(targetEntry) + (target.position === 'bottom' ? 1 : 0)
      : otherEntries.length;

    this.setState({ drop: null });

    boxedContext.moveEntry(this.props.expression, draggedEntry, index);
  };

  setTbody = node => {
    this._tbody = node;
  };

  _getEntries() {
    const { expression } = this.props;

    const resultEntry = this._boxedContext.getResultEntry(expression);

    return this._boxedContext.getEntries(expression).filter(entry => entry !== resultEntry);
  }

  _getDropTarget(event) {
    const draggedEntry = this._boxedContext.getDraggedEntry();

    if (!draggedEntry || draggedEntry.$parent !== this.props.expression) {
      return null;
    }

    const row = getRow(event.target, this._tbody);

    if (!row) {
      return null;
    }

    const index = Array.prototype.indexOf.call(this._tbody.children, row);
    const entries = this._getEntries();

    if (entries[index] === draggedEntry) {
      return null;
    }

    // the result row comes last; entries go above it
    if (index >= entries.length) {
      return { index, position: 'top' };
    }

    const { top, height } = row.getBoundingClientRect();

    return { index, position: event.clientY < top + height / 2 ? 'top' : 'bottom' };
  }

  render() {
    const { expression } = this.props;
    const { drop } = this.state;

    const boxedContext = this._boxedContext;
    const translate = this._translate;

    const resultEntry = boxedContext.getResultEntry(expression);
    const entries = this._getEntries();

    const getDropPosition = index => drop && drop.index === index ? drop.position : null;

    return (
      <table
        className="boxed-context"
        aria-label={ translate('Context') }
      >
        <tbody
          ref={ this.setTbody }
          onDragOver={ this.onDragOver }
          onDragLeave={ this.onDragLeave }
          onDrop={ this.onDrop }
        >
          {
            entries.map((entry, index) => (
              <ContextEntry
                key={ entry.id }
                entry={ entry }
                context={ expression }
                dropPosition={ getDropPosition(index) }
              />
            ))
          }
          {
            resultEntry
              ? (
                <ContextEntry
                  key={ resultEntry.id }
                  entry={ resultEntry }
                  context={ expression }
                  dropPosition={ getDropPosition(entries.length) }
                />
              ) : (

                // the result entry is created, and serialized, once implemented
                <tr
                  className={ getRowClassName([ 'boxed-context-result' ], getDropPosition(entries.length)) }
                  onContextMenu={ this.openResultMenu }
                >
                  <td className="boxed-context-entry-name">
                    <AddEntryButton context={ expression } />
                    <div className="boxed-context-entry-name-content">
                      <ResultLabel />
                    </div>
                  </td>
                  <td className="boxed-context-entry-value">
                    <TypeSelect onChange={ type => boxedContext.addResult(expression, type) } />
                  </td>
                </tr>
              )
          }
        </tbody>
      </table>
    );
  }
}

// entry names and types are variables of subsequent and nested entries
const BoxedContextEditorComponent = withChangeSupport(
  _BoxedContextEditorComponent,
  ({ expression }) => {
    const dependencies = [];
    function visit(value) {
      if (!value) {
        return;
      }
      dependencies.push(value);
      if (is(value, 'dmn:Context')) {
        value.get('contextEntry').forEach(entry => {
          dependencies.push(entry, entry.get('variable'));
          visit(entry.get('value'));
        });
      } else if (is(value, 'dmn:FunctionDefinition')) {
        visit(value.get('body'));
      }
    }
    visit(expression);
    return dependencies.filter(Boolean);
  }
);

class _ContextEntry extends Component {
  constructor(props, context) {
    super(props, context);

    this._boxedContext = context.injector.get('boxedContext');
    this._contextMenu = context.injector.get('contextMenu');
    this._translate = context.injector.get('translate');

    this.state = {
      dragging: false
    };
  }

  openEntryEditor = event => {
    const cell = event.target.closest('td');

    const { left, bottom } = cell.getBoundingClientRect();

    this._contextMenu.open({ x: left, y: bottom }, {
      contextMenuType: 'context-entry-edit',
      entry: this.props.entry
    });
  };

  openEntryMenu = event => {

    // the row of the innermost entry handles the event
    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();

    const { entry, context } = this.props;

    this._contextMenu.open({ x: event.pageX, y: event.pageY }, {
      contextMenuType: 'context-entry-menu',
      entry,
      context
    });
  };

  onDragStart = event => {
    const { dataTransfer } = event;

    // required to start dragging in some browsers
    if (dataTransfer) {
      dataTransfer.effectAllowed = 'move';
      dataTransfer.setData('text/plain', '');
    }

    this._boxedContext.setDraggedEntry(this.props.entry);

    this.setState({ dragging: true });
  };

  onDragEnd = () => {
    this._boxedContext.setDraggedEntry(null);

    this.setState({ dragging: false });
  };

  changeType = type => {
    this._boxedContext.changeType(this.props.entry, type);
  };

  render() {
    const { entry, context, dropPosition } = this.props;
    const { dragging } = this.state;

    const boxedContext = this._boxedContext;
    const translate = this._translate;

    const value = boxedContext.getValue(entry);
    const isResult = boxedContext.isResultEntry(context, entry);
    const isTypePending = boxedContext.isTypePending(entry);

    // an entry other than the result may lack a variable in imported diagrams
    const isNamed = !!entry.get('variable');

    const Expression = this.context.components.getComponent('expression', {
      expression: value
    });

    return (
      <tr
        className={ getRowClassName([
          isResult ? 'boxed-context-result' : '',
          dragging ? 'dragged' : ''
        ], dropPosition) }
        onContextMenu={ this.openEntryMenu }
      >
        <td
          className="boxed-context-entry-name"
          onDblClick={ isNamed ? this.openEntryEditor : undefined }
        >
          { isResult && <AddEntryButton context={ context } /> }
          {
            !isResult && (
              <span
                className="boxed-context-entry-drag dmn-icon-drag"
                draggable="true"
                title={ translate('Move entry') }
                onDragStart={ this.onDragStart }
                onDragEnd={ this.onDragEnd }
              />
            )
          }
          <div className="boxed-context-entry-name-content">
            { isResult ? <ResultLabel /> : <EntryName entry={ entry } /> }
            {
              isNamed && (
                <button
                  aria-label={ translate('Edit entry') }
                  type="button"
                  className="edit-button dmn-icon-edit"
                  onClick={ this.openEntryEditor }
                />
              )
            }
          </div>
          { isNamed && <EntryType entry={ entry } /> }
        </td>
        <td className="boxed-context-entry-value">
          {
            isTypePending || !value
              ? <TypeSelect onChange={ this.changeType } />
              : <Expression parent={ entry } expression={ value } />
          }
        </td>
      </tr>
    );
  }
}

const ContextEntry = withChangeSupport(
  _ContextEntry,
  ({ entry }) => [ entry, entry.get('variable') ].filter(Boolean)
);

function TypeSelect({ onChange }) {
  return (
    <ExpressionTypeSelect
      className="boxed-context-type-select"
      types={ ENTRY_TYPES }
      onChange={ onChange }
    />
  );
}

function AddEntryButton({ context }, { injector }) {
  const boxedContext = injector.get('boxedContext');
  const translate = injector.get('translate');

  return (
    <button
      type="button"
      className="boxed-context-add-entry dmn-icon-plus"
      title={ translate('Add entry') }
      aria-label={ translate('Add entry') }
      onClick={ () => boxedContext.addEntry(context) }
    />
  );
}

function EntryName({ entry }, { injector }) {
  const boxedContext = injector.get('boxedContext');
  const translate = injector.get('translate');

  const name = boxedContext.getName(entry);

  return (
    <span className={ [ 'boxed-context-entry-name-text', name ? '' : 'placeholder' ].join(' ') }>
      { name || translate('Name') }
    </span>
  );
}

function EntryType({ entry }, { injector }) {
  const boxedContext = injector.get('boxedContext');
  const translate = injector.get('translate');

  const type = boxedContext.getType(entry);

  return (
    <div className="boxed-context-entry-type" title={ translate('Entry type') }>
      { type && translate(type) }
    </div>
  );
}

function ResultLabel(_, { injector }) {
  const translate = injector.get('translate');

  return <span className="boxed-context-result-label">{ translate('Result') }</span>;
}


// helpers //////////////////////

function getRowClassName(classNames, dropPosition) {
  return [
    'boxed-context-entry',
    ...classNames,
    dropPosition ? `dragover ${ dropPosition }` : ''
  ].filter(Boolean).join(' ');
}

function getRow(node, tbody) {
  for (let current = node; current && current !== tbody; current = current.parentNode) {
    if (current.parentNode === tbody) {
      return current;
    }
  }

  return null;
}
