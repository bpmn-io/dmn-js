import InputSelect from './InputSelect';

import { getTypeRefOptions } from '../util/TypeRefUtil';

/**
 * Edits a type reference, offering the configured data types.
 *
 * @example
 *
 * <TypeRefEditor value={ typeRef } onChange={ setTypeRef } />
 */
export default function TypeRefEditor({ value, onChange }, { injector }) {
  const dataTypes = injector.get('dataTypes');
  const translate = injector.get('translate');

  const options = getTypeRefOptions(dataTypes.getAll());

  const label = translate('Type');

  return (
    <div className="dms-form-control">
      <label className="dms-label">
        { label }:
      </label>

      <InputSelect
        className="type-ref-edit-select"
        label={ label }
        onChange={ onChange }
        options={ options }
        value={ value } />
    </div>
  );
}
