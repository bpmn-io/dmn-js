import { isArray, isNumber } from 'min-dash';

import { is } from 'dmn-js-shared/lib/util/ModelUtil';

import BoxedContext from './BoxedContext';

/**
 * Edits boxed contexts (`dmn:Context`) and their entries.
 */
export default class BoxedContextEditor extends BoxedContext {
  static $inject = [ 'eventBus', 'modeling', 'dmnFactory' ];

  constructor(eventBus, modeling, dmnFactory) {
    super();

    this._modeling = modeling;
    this._dmnFactory = dmnFactory;

    // entries whose expression type the user has yet to pick
    this._typePending = new WeakSet();

    eventBus.on('commandStack.element.updateProperties.postExecuted', ({ context }) => {
      this._initNewContexts(context);
    });

    eventBus.on('commandStack.element.updateProperties.executed', ({ context }) => {
      if ('value' in context.properties && this._typePending.delete(context.element)) {
        context.resolvedTypePending = true;
      }
    });

    eventBus.on('commandStack.element.updateProperties.reverted', ({ context }) => {
      if (context.resolvedTypePending) {
        this._typePending.add(context.element);
      }
    });
  }

  /**
   * Add an entry to a context, above the result entry. The user picks
   * the expression type of the new entry afterwards.
   *
   * @param {ModdleElement} context
   * @param {number} [index] defaults to right above the result entry
   */
  addEntry(context, index) {
    const entry = this._createEntry({ named: true });

    const entries = [ ...this.getEntries(context) ];
    const maxIndex = this._getMaxEntryIndex(context, entries);

    entries.splice(isNumber(index) ? Math.min(index, maxIndex) : maxIndex, 0, entry);

    // flag before adding as the entry renders while being added
    this._typePending.add(entry);

    this._modeling.updateProperties(context, { contextEntry: entries });
  }

  /**
   * Implement the result of a context that has no result entry yet.
   *
   * @param {ModdleElement} context
   * @param {string} type expression type, e.g. `dmn:Context`
   */
  addResult(context, type) {
    if (this.getResultEntry(context)) {
      return;
    }

    const entry = this._createEntry({ named: false, type });

    this._modeling.updateProperties(context, {
      contextEntry: [ ...this.getEntries(context), entry ]
    });
  }

  /**
   * Move an entry within its context, keeping it above the result entry.
   *
   * @param {ModdleElement} context
   * @param {ModdleElement} entry
   * @param {number} index
   */
  moveEntry(context, entry, index) {
    const entries = this.getEntries(context).filter(e => e !== entry);

    entries.splice(Math.min(index, this._getMaxEntryIndex(context, entries)), 0, entry);

    this._modeling.updateProperties(context, { contextEntry: entries });
  }

  /**
   * Set the entry being dragged.
   *
   * @param {ModdleElement|null} entry
   */
  setDraggedEntry(entry) {
    this._draggedEntry = entry;
  }

  /**
   * @return {ModdleElement|null}
   */
  getDraggedEntry() {
    return this._draggedEntry || null;
  }

  /**
   * @param {ModdleElement} context
   * @param {ModdleElement} entry
   */
  removeEntry(context, entry) {
    this._modeling.updateProperties(context, {
      contextEntry: this.getEntries(context).filter(e => e !== entry)
    });
  }

  /**
   * @param {ModdleElement} entry
   * @param {string} name
   */
  updateName(entry, name) {
    this._modeling.updateProperties(entry.get('variable'), { name });
  }

  /**
   * @param {ModdleElement} entry
   * @param {string} [typeRef] removes the type if empty
   */
  updateType(entry, typeRef) {
    this._modeling.updateProperties(entry.get('variable'), {
      typeRef: (typeRef || '').trim() || undefined
    });
  }

  /**
   * Replace the expression of an entry with an empty one of the given type.
   *
   * @param {ModdleElement} entry
   * @param {string} type expression type, e.g. `dmn:Context`
   */
  changeType(entry, type) {
    const value = this.getValue(entry);

    if (value && value.$type === type && !this.isTypePending(entry)) {
      return;
    }

    this._modeling.updateProperties(entry, {
      value: value && value.$type === type ? value : this._dmnFactory.create(type)
    });
  }

  /**
   * Check whether the user has yet to pick the expression type of an entry.
   *
   * @param {ModdleElement} entry
   *
   * @return {boolean}
   */
  isTypePending(entry) {
    return this._typePending.has(entry);
  }

  _createEntry({ named, type = 'dmn:LiteralExpression' }) {
    const entry = this._dmnFactory.create('dmn:ContextEntry', {
      value: this._dmnFactory.create(type)
    });

    entry.get('value').$parent = entry;

    if (named) {
      const variable = this._dmnFactory.create('dmn:InformationItem', { name: '' });

      variable.$parent = entry;

      entry.set('variable', variable);
    }

    return entry;
  }

  _initNewContexts({ properties, oldProperties }) {
    Object.keys(properties).forEach(key => {
      const oldValues = toArray(oldProperties[key]);

      toArray(properties[key])
        .filter(value => !oldValues.includes(value))
        .map(value => is(value, 'dmn:ContextEntry') ? value.get('value') : value)
        .map(value => is(value, 'dmn:FunctionDefinition') ? value.get('body') : value)
        .filter(value => is(value, 'dmn:Context') && !this.getEntries(value).length)
        .forEach(context => this.addEntry(context));
    });
  }

  // entries go above the result entry
  _getMaxEntryIndex(context, entries) {
    return this.getResultEntry(context) ? entries.length - 1 : entries.length;
  }
}


// helpers //////////////////////

function toArray(value) {
  if (isArray(value)) {
    return value;
  }

  return value ? [ value ] : [];
}
