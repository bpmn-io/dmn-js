import { is } from 'dmn-js-shared/lib/util/ModelUtil';

export class BoxedContextComponentProvider {
  static $inject = [ 'components' ];

  constructor(components) {
    components.onGetComponent('expression', ({ expression }) => {
      if (is(expression, 'dmn:Context')) {
        return BoxedContextComponent;
      }
    });
  }
}

function BoxedContextComponent({ expression }, { injector }) {
  const boxedContext = injector.get('boxedContext');
  const translate = injector.get('translate');

  const entries = boxedContext.getEntries(expression);

  return (
    <table className="boxed-context" aria-label={ translate('Context') }>
      <tbody>
        {
          entries.map(entry => (
            <ContextEntry key={ entry.id } entry={ entry } context={ expression } />
          ))
        }
      </tbody>
    </table>
  );
}

function ContextEntry({ entry, context }, { components, injector }) {
  const boxedContext = injector.get('boxedContext');
  const translate = injector.get('translate');

  const isResult = boxedContext.isResultEntry(context, entry);

  const name = boxedContext.getName(entry);
  const type = boxedContext.getType(entry);
  const value = boxedContext.getValue(entry);

  const Expression = components.getComponent('expression', {
    expression: value
  });

  return (
    <tr className={ [ 'boxed-context-entry', isResult ? 'boxed-context-result' : '' ].join(' ') }>
      <td className="boxed-context-entry-name">
        <div className="boxed-context-entry-name-content">
          {
            isResult
              ? <span className="boxed-context-result-label">{ translate('Result') }</span>
              : <span className="boxed-context-entry-name-text">{ name }</span>
          }
        </div>
        { type && <div className="boxed-context-entry-type">{ translate(type) }</div> }
      </td>
      <td className="boxed-context-entry-value">
        { value && <Expression parent={ entry } expression={ value } /> }
      </td>
    </tr>
  );
}
