import { Component } from 'inferno';

import TypeRefEditor from 'dmn-js-shared/lib/components/TypeRefEditor';
import ValidatedInput from 'dmn-js-shared/lib/components/ValidatedInput';

export class EntryEditorProvider {
  static $inject = [ 'components' ];

  constructor(components) {
    components.onGetComponent('context-menu', (context = {}) => {
      if (context.contextMenuType === 'context-entry-edit') {
        return EntryEditor;
      }
    });
  }
}

class EntryEditor extends Component {
  constructor(props, context) {
    super(props, context);

    const { injector } = context;

    this._boxedContext = injector.get('boxedContext');
    this._translate = injector.get('translate');

    this.setName = injector.get('debounceInput')(this.setName);
  }

  setName = ({ isValid, value }) => {
    if (isValid) {
      this._boxedContext.updateName(this.props.context.entry, value);
    }
  };

  validateName = name => {
    const { entry } = this.props.context;

    if (this._boxedContext.isDuplicateName(entry.$parent, entry, name)) {
      return this._translate('Entry name must be unique in this context.');
    }
  };

  setType = type => {
    this._boxedContext.updateType(this.props.context.entry, type);
  };

  render() {
    const { entry } = this.props.context;

    const boxedContext = this._boxedContext;
    const translate = this._translate;

    return (
      <div className="context-entry-edit">
        <div className="context-menu-container">
          <div className="dms-form-control">
            <label className="dms-label">
              { translate('Entry name') }
            </label>

            <ValidatedInput
              label={ translate('Entry name') }
              className="ref-entry-name"
              value={ boxedContext.getName(entry) || '' }
              validate={ this.validateName }
              onInput={ this.setName } />
          </div>
        </div>

        <div className="type-ref-edit context-menu-container">
          <TypeRefEditor value={ boxedContext.getType(entry) } onChange={ this.setType } />
        </div>
      </div>
    );
  }
}
