/**
 * Provides access to boxed contexts (`dmn:Context`) and their entries.
 */
export default class BoxedContext {

  /**
   * @param {ModdleElement} context
   *
   * @return {ModdleElement[]} entries, including the result entry
   */
  getEntries(context) {
    return context.get('contextEntry');
  }

  /**
   * @param {ModdleElement} entry
   *
   * @return {string|undefined}
   */
  getName(entry) {
    const variable = entry.get('variable');

    return variable && variable.get('name');
  }

  /**
   * @param {ModdleElement} entry
   *
   * @return {string|undefined} the type reference of the entry
   */
  getType(entry) {
    const variable = entry.get('variable');

    return variable && variable.get('typeRef');
  }

  /**
   * @param {ModdleElement} entry
   *
   * @return {ModdleElement|undefined} the expression of the entry
   */
  getValue(entry) {
    return entry.get('value');
  }

  /**
   * Get the result entry of a context. Per DMN, this is the last entry,
   * if it has no variable.
   *
   * @param {ModdleElement} context
   *
   * @return {ModdleElement|undefined}
   */
  getResultEntry(context) {
    const entries = this.getEntries(context);
    const lastEntry = entries[entries.length - 1];

    return lastEntry && !lastEntry.get('variable') ? lastEntry : undefined;
  }

  /**
   * @param {ModdleElement} context
   * @param {ModdleElement} entry
   *
   * @return {boolean}
   */
  isResultEntry(context, entry) {
    return this.getResultEntry(context) === entry;
  }

  /**
   * Check whether another entry of the context has the given name.
   * Per DMN, entry names must be unique within their context.
   *
   * @param {ModdleElement} context
   * @param {ModdleElement} entry
   * @param {string} name
   *
   * @return {boolean}
   */
  isDuplicateName(context, entry, name) {
    const trimmedName = (name || '').trim();

    return !!trimmedName && this.getEntries(context).some(
      otherEntry => otherEntry !== entry && (this.getName(otherEntry) || '').trim() === trimmedName
    );
  }
}
