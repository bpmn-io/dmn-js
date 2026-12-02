const CHANGE_TYPE_LABELS = {
  'dmn:LiteralExpression': 'Change to literal expression',
  'dmn:Context': 'Change to context'
};

export class EntryMenuProvider {
  static $inject = [ 'components' ];

  constructor(components) {
    components.onGetComponent('context-menu', (context = {}) => {
      if (context.contextMenuType === 'context-entry-menu') {
        return EntryMenu;
      }
    });
  }
}

// `entry` is undefined for the result row of a context without result entry
function EntryMenu({ context: { context, entry } }, { injector }) {
  const boxedContext = injector.get('boxedContext');
  const contextMenu = injector.get('contextMenu');
  const translate = injector.get('translate');

  const trigger = action => () => {
    action();

    contextMenu.close();
  };

  const entries = boxedContext.getEntries(context);

  const value = entry && boxedContext.getValue(entry);
  const isResult = !entry || boxedContext.isResultEntry(context, entry);
  const index = entry ? entries.indexOf(entry) : entries.length;

  const changeType = type => entry
    ? boxedContext.changeType(entry, type)
    : boxedContext.addResult(context, type);

  return (
    <div
      className="context-menu-flex"
      tabIndex={ 0 }
      role="menu"
      aria-label={ translate('Context entry menu') }
    >
      <div className="context-menu-group" role="presentation">
        {
          Object.keys(CHANGE_TYPE_LABELS).map(type => {
            const isCurrent = !!value && value.$type === type &&
              !boxedContext.isTypePending(entry);

            return (
              <div
                className={ [
                  'context-menu-group-entry',
                  'context-menu-entry-change-type',
                  isCurrent ? 'disabled' : ''
                ].join(' ') }
                onClick={ trigger(() => changeType(type)) }
                tabIndex="-1"
                role="menuitem"
                aria-disabled={ isCurrent }
              >
                { translate(CHANGE_TYPE_LABELS[type]) }
              </div>
            );
          })
        }
      </div>
      <div className="context-menu-group" role="presentation">
        <div
          className="context-menu-group-entry context-menu-entry-add-entry-above"
          onClick={ trigger(() => boxedContext.addEntry(context, index)) }
          tabIndex="-1"
          role="menuitem"
        >
          { translate('Add entry above') }
        </div>
        {
          !isResult && (
            <div
              className="context-menu-group-entry context-menu-entry-add-entry-below"
              onClick={ trigger(() => boxedContext.addEntry(context, index + 1)) }
              tabIndex="-1"
              role="menuitem"
            >
              { translate('Add entry below') }
            </div>
          )
        }
        {
          !isResult && (
            <div
              className="context-menu-group-entry context-menu-entry-remove-entry"
              onClick={ trigger(() => boxedContext.removeEntry(context, entry)) }
              tabIndex="-1"
              role="menuitem"
            >
              { translate('Remove entry') }
            </div>
          )
        }
      </div>
    </div>
  );
}
