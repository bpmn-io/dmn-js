import { is } from 'dmn-js-shared/lib/util/ModelUtil';

export class DmnFactory {
  static $inject = [ 'moddle' ];

  constructor(moddle) {
    this._moddle = moddle;
  }

  create(type, attrs = {}) {
    const element = this._moddle.create(type, attrs);

    this._ensureId(element);

    return element;
  }

  _ensureId(element) {

    // generate semantic ids for elements
    // dmn:ContextEntry -> ContextEntry_ID
    const prefix = (element.$type || '').replace(/^[^:]*:/g, '') + '_';

    if (!element.id && is(element, 'dmn:DMNElement')) {
      element.id = this._moddle.ids.nextPrefixed(prefix, element);
    }
  }
}
