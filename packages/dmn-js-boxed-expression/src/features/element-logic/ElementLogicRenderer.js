import { withChangeSupport } from '../../util/withChangeSupport';

const FALLBACK_PRIORITY = 100;

export default class ElementLogicRenderer {
  static $inject = [ 'components', 'viewer' ];

  constructor(components, viewer) {

    const Logic = withChangeSupport(
      LogicComponent,
      () => [ viewer.getRootElement() ]
    );

    components.onGetComponent('body', () => Logic);

    components.onGetComponent('expression', FALLBACK_PRIORITY, () => FallbackExpression);
  }
}

function LogicComponent(_, { injector }) {
  const components = injector.get('components');
  const elementLogic = injector.get('elementLogic');
  const viewer = injector.get('viewer');

  const rootElement = viewer.getRootElement();
  const expression = elementLogic.getLogic();

  const Expression = components.getComponent('expression', {
    expression
  });

  return (
    <Expression parent={ rootElement } expression={ expression } />
  );
}

function FallbackExpression({ expression }, { injector }) {
  const translate = injector.get('translate');

  if (!expression) {
    return null;
  }

  return (
    <div className="dmn-boxed-expression-unsupported">
      { translate('Expression of type {type} is not supported.', {
        type: expression.$type
      }) }
    </div>
  );
}
