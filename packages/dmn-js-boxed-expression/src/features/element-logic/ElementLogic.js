import { is } from 'dmn-js-shared/lib/util/ModelUtil';

const LOGIC_PROPERTY = {
  'dmn:Decision': 'decisionLogic',
  'dmn:BusinessKnowledgeModel': 'encapsulatedLogic',
  'dmn:FunctionDefinition': 'body'
};

/**
 * Provides access to the boxed expression implementing the viewed decision
 * or business knowledge model.
 */
export default class ElementLogic {
  static $inject = [ 'viewer' ];

  constructor(viewer) {
    this._viewer = viewer;
  }

  /**
   * @return {ModdleElement|undefined}
   */
  getLogic() {
    const element = this._viewer.getRootElement();
    const property = getLogicProperty(element);

    return property && element.get(property);
  }
}

/**
 * Get the property holding the boxed expression of an element,
 * e.g. `decisionLogic` of a decision.
 *
 * @param {ModdleElement} element
 *
 * @return {string|undefined}
 */
export function getLogicProperty(element) {
  const type = Object.keys(LOGIC_PROPERTY).find(type => is(element, type));

  return type && LOGIC_PROPERTY[type];
}
