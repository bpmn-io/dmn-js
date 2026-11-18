import { Component, createPortal } from 'inferno';

import {
  inject
} from 'table-js/lib/components';

import { assign } from 'min-dash';

import {
  domify,
  remove as domRemove
} from 'min-dom';


export default class InputSelect extends Component {

  constructor(props, context) {
    super(props, context);

    inject(this);

    const { value } = props;

    this.state = {
      value,
      optionsVisible: false
    };

    this._portalEl = null;
  }

  componentDidMount() {
    document.addEventListener('mousedown', this.onGlobalClick);
    document.addEventListener('focusin', this.onFocusChanged);

    this.keyboard.addListener(this.onKeyboard);
  }

  componentWillUnmount() {
    document.removeEventListener('focusin', this.onFocusChanged);
    document.removeEventListener('mousedown', this.onGlobalClick);

    this.keyboard.removeListener(this.onKeyboard);

    this.removePortalEl();
  }

  componentWillReceiveProps(props) {
    const { value } = props;

    this.setState({
      value
    });
  }

  componentWillUpdate(nextProps, nextState) {
    const { optionsVisible } = nextState;

    if (optionsVisible) {
      if (!this._portalEl) {
        this.addPortalEl();
      }
    } else {
      if (this._portalEl) {
        this.removePortalEl();
      }
    }
  }

  componentDidUpdate(prevProps, prevState) {
    const { optionsVisible } = this.state;

    if (!optionsVisible || !this.inputNode) {
      return;
    }

    const opened = !prevState.optionsVisible;

    if (opened && this.inputNode.scrollIntoView) {
      this.inputNode.scrollIntoView({ block: 'nearest' });
    }

    const optionsBounds = this.getOptionsBounds();

    assign(this._portalEl.style, {
      top: '',
      bottom: '',
      ...optionsBounds
    });

    if (opened) {
      this.scrollToActiveOption();
    }
  }

  getOptionsBounds() {
    const container = this.renderer.getContainer();
    const {
      top: containerTop, left: containerLeft, bottom: containerBottom
    } = container.getBoundingClientRect();

    const {
      top: inputTop, left: inputLeft, width, bottom: inputBottom
    } = this.inputNode.getBoundingClientRect();

    const left = inputLeft - containerLeft + container.scrollLeft;

    const spaceBelow = Math.max(containerBottom - inputBottom, 0);
    const spaceAbove = Math.max(inputTop - containerTop, 0);

    const bounds = {
      left: `${left}px`,
      width: `${width}px`
    };

    // open downwards if all options fit, otherwise towards the side with more room
    if (spaceBelow >= this.getOptionsHeight() || spaceBelow >= spaceAbove) {
      bounds.top = `${inputBottom - containerTop + container.scrollTop}px`;
      bounds['max-height'] = `${spaceBelow}px`;
    } else {
      bounds.bottom = `${containerBottom - inputTop - container.scrollTop}px`;
      bounds['max-height'] = `${spaceAbove}px`;
    }

    return bounds;
  }

  getOptionsHeight() {
    const portalEl = this._portalEl;

    if (!portalEl) {
      return 0;
    }

    // content height regardless of max-height, plus borders
    return portalEl.scrollHeight + portalEl.offsetHeight - portalEl.clientHeight;
  }

  scrollToActiveOption() {
    const portalEl = this._portalEl;
    const active = portalEl && portalEl.querySelector('.option.active');

    if (!active) {
      return;
    }

    // scroll the options only, unlike Element#scrollIntoView
    const { offsetTop, offsetHeight } = active;

    if (offsetTop + offsetHeight > portalEl.scrollTop + portalEl.clientHeight) {
      portalEl.scrollTop = offsetTop + offsetHeight - portalEl.clientHeight;
    } else if (offsetTop < portalEl.scrollTop) {
      portalEl.scrollTop = offsetTop;
    }
  }

  addPortalEl() {
    this._portalEl = domify('<div class="dms-select-options"></div>');

    const container = this.renderer.getContainer();

    container.appendChild(this._portalEl);

    // suppress mousedown event propagation to handle click events inside the component
    this._portalEl.addEventListener('mousedown', stopPropagation);
  }

  removePortalEl() {
    if (this._portalEl) {
      this._portalEl.removeEventListener('mousedown', stopPropagation);

      domRemove(this._portalEl);

      this._portalEl = null;
    }
  }

  onChange = (value) => {
    this.setState({
      value
    });

    const { onChange } = this.props;

    if (typeof onChange !== 'function') {
      return;
    }

    onChange(value);
  };

  onInputClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    this.setOptionsVisible(!this.state.optionsVisible);

    this.focusInput();
  };

  onInput = (event) => {
    const { value } = event.target;

    this.onChange(value);
  };

  onOptionClick = (value, event) => {
    event.preventDefault();
    event.stopPropagation();

    this.setOptionsVisible(false);

    this.onChange(value);

    this.focusInput();
  };

  /**
   * Focus input node
   */
  focusInput() {
    const node = this.inputNode;

    node.focus();

    // move cursor to end of input
    if ('selectionStart' in node) {
      node.selectionStart = 100000;
    }
  }

  checkClose(focusTarget) {

    if (this._portalEl
      && !this._portalEl.contains(focusTarget)
      && !this.parentNode.contains(focusTarget)) {
      this.setOptionsVisible(false);
    }
  }

  onFocusChanged = (evt) => {
    this.checkClose(evt.target);
  };

  onGlobalClick = (evt) => {
    this.checkClose(evt.target);
  };

  select(direction) {

    const {
      options
    } = this.props;

    const {
      value
    } = this.state;

    if (!options) {
      return;
    }

    const option = options.filter(o => o.value === value)[0];

    const idx = option
      ? options.indexOf(option)
      : -1;

    const nextIdx = (
      idx === -1
        ? (
          direction === 1
            ? 0
            : options.length - 1)
        : ((idx + direction) % options.length)
    );

    const nextOption = options[nextIdx < 0 ? options.length + nextIdx : nextIdx];

    this.onChange(nextOption.value);
  }

  setOptionsVisible(optionsVisible) {
    this.setState({
      optionsVisible
    });
  }

  onKeyDown = (evt) => {

    const {
      optionsVisible
    } = this.state;

    var code = evt.which;

    // DOWN or UP
    if (code === 40 || code === 38) {

      evt.stopPropagation();
      evt.preventDefault();

      if (!optionsVisible) {
        this.setOptionsVisible(true);
      } else {
        this.select(code === 40 ? 1 : -1);
      }
    }

    if (optionsVisible) {

      // ENTER
      // ESC
      if (code === 13 || code === 27) {
        evt.stopPropagation();
        evt.preventDefault();

        this.setOptionsVisible(false);
      }
    }
  };

  onKeyboard = (keycode) => {
    const { optionsVisible } = this.state;

    if (!optionsVisible) {
      return;
    }

    // close on ESC
    if (keycode === 27) {
      this.setOptionsVisible(false);

      return true;
    }
  };

  renderOptions(options, activeOption) {
    const { label } = this.props;

    const renderOption = option => (
      <div
        className={
          [ 'option', activeOption === option ? 'active' : '' ].join(' ')
        }
        role="option"
        aria-selected={ activeOption === option }
        data-value={ option.value }
        onClick={ e => this.onOptionClick(option.value, e) }>
        { option.label }
      </div>
    );

    return (
      <div className="options" role="listbox" aria-label={ label }>
        {
          groupOptions(options).flatMap(({ group, options }) => {
            if (!group || !group.name) {
              return options.map(renderOption);
            }

            return (
              <div role="group" aria-label={ group.name }>
                <div className="group-label" aria-hidden="true">
                  { group.name }
                </div>
                { options.map(renderOption) }
              </div>
            );
          })
        }
      </div>
    );
  }

  render() {
    const {
      className,
      label: inputLabel,
      id,
      options,
      noInput,
      title
    } = this.props;

    const {
      optionsVisible,
      value
    } = this.state;

    const option = options ? options.filter(o => o.value === value)[0] : false;

    const label = option ? option.label : value;

    return (
      <div
        title={ title }
        ref={ node => this.parentNode = node }
        className={ [ className || '', 'dms-input-select' ].join(' ') }
        onClick={ this.onInputClick }>
        {
          noInput
            ? (
              <div
                aria-label={ inputLabel }
                className="dms-input"
                tabIndex="0"
                onKeyDown={ this.onKeyDown }
                ref={ node => this.inputNode = node }
              >{ label }</div>
            ) : (
              <input
                aria-label={ inputLabel }
                className="dms-input"
                onInput={ this.onInput }
                onKeyDown={ this.onKeyDown }
                spellCheck="false"
                ref={ node => this.inputNode = node }
                type="text"
                value={ value }
                id={ id }
              />
            )
        }
        <span
          className={ [
            'dms-input-select-icon',
            optionsVisible ? 'dmn-icon-up' : 'dmn-icon-down'
          ].join(' ') }>
        </span>
        {
          optionsVisible
            && createPortal(this.renderOptions(options, option), this._portalEl)
        }
      </div>
    );
  }
}

InputSelect.$inject = [ 'keyboard', 'renderer' ];


// helper ////
function stopPropagation(event) {
  event.stopPropagation();
}

/**
 * Split options into runs of options belonging to the same group, as
 * identified by the group ID.
 */
function groupOptions(options) {
  const runs = [];

  options.forEach(option => {
    const run = runs[runs.length - 1];

    if (run && getGroupId(run.group) === getGroupId(option.group)) {
      return run.options.push(option);
    }

    runs.push({ group: option.group, options: [ option ] });
  });

  return runs;
}

function getGroupId(group) {
  return group && group.id;
}
