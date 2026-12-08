import { ExpressionTypeSelect } from '../../../components/ExpressionTypeSelect';

const LOGIC_TYPES = [
  'dmn:LiteralExpression',
  'dmn:Context',
  'dmn:FunctionDefinition'
];

export default class ElementLogicSelector {
  static $inject = [ 'components' ];

  constructor(components) {
    components.onGetComponent(
      'expression',
      ({ expression }) => !expression && ElementLogicSelectorComponent
    );
  }
}

function ElementLogicSelectorComponent({ parent }, { injector }) {
  const elementLogic = injector.get('elementLogic');
  const dmnFactory = injector.get('dmnFactory');

  return (
    <ExpressionTypeSelect
      className="dmn-boxed-expression-element-logic-selector"
      types={ LOGIC_TYPES }
      onChange={ type => elementLogic.setLogic(parent, dmnFactory.create(type)) }
    />
  );
}
