import { is } from 'dmn-js-shared/lib/util/ModelUtil';

import ElementLogic, { getLogicProperty } from './ElementLogic';

/**
 * Implements decisions, business knowledge models and function definitions
 * with boxed expressions.
 */
export default class ElementLogicEditor extends ElementLogic {
  static $inject = [ 'viewer', 'modeling', 'dmnFactory' ];

  constructor(viewer, modeling, dmnFactory) {
    super(viewer);

    this._modeling = modeling;
    this._dmnFactory = dmnFactory;
  }

  /**
   * Set the boxed expression implementing an element. Per DMN, a business
   * knowledge model is implemented by a function definition, which wraps
   * any other expression.
   *
   * @param {ModdleElement} element
   * @param {ModdleElement} [logic] removes the logic if not set
   */
  setLogic(element, logic) {
    const property = getLogicProperty(element);

    if (!property) {
      throw new Error(`cannot set logic on <${element.$type}>`);
    }

    if (
      is(element, 'dmn:BusinessKnowledgeModel') &&
      logic && !is(logic, 'dmn:FunctionDefinition')
    ) {
      const body = logic;

      logic = this._dmnFactory.create('dmn:FunctionDefinition', { body });

      body.$parent = logic;
    }

    this._modeling.updateProperties(element, {
      [ property ]: logic
    });
  }
}
