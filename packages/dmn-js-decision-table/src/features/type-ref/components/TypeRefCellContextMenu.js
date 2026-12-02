import { Component } from 'inferno';

import { is, isInput, isOutput } from 'dmn-js-shared/lib/util/ModelUtil';

import TypeRefEditor from 'dmn-js-shared/lib/components/TypeRefEditor';


export default class TypeRefCellContextMenu extends Component {

  constructor(props, context) {
    super(props);

    this._modeling = context.injector.get('modeling');
  }

  onTypeChange = (value) => {
    const element = this.getElement();

    const actualElement = is(element, 'dmn:LiteralExpression')
      ? element.$parent
      : element;

    let newProperties;

    if (isInput(actualElement)) {
      newProperties = {
        inputExpression: {
          typeRef: value
        }
      };
    } else if (isOutput(actualElement)) {
      newProperties = {
        typeRef: value
      };
    }

    this._modeling.updateProperties(actualElement, newProperties);
  };

  getElement() {
    return this.props.context.input || this.props.context.output;
  }

  render() {
    const element = this.getElement();

    const typeRef = (
      is(element, 'dmn:InputClause') ?
        element.inputExpression :
        element
    ).typeRef;

    return (
      <div className="type-ref-edit context-menu-container">
        <TypeRefEditor value={ typeRef } onChange={ this.onTypeChange } />
      </div>
    );
  }
}