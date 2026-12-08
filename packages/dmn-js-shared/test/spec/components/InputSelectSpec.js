import * as sinon from 'sinon';
import { expect } from 'chai';


import TestContainerSupport from 'mocha-test-container-support';

import { render } from 'inferno';

import DiContainer from './DiContainer';

import {
  findRenderedDOMElementWithClass
} from 'inferno-test-utils';

import {
  createInjector
} from 'test/util/InjectorUtil';

import {
  triggerClick,
  triggerInputEvent,
  triggerKeyEvent,
  triggerFocusIn,
  triggerMouseEvent
} from 'test/util/EventUtil';

import InputSelect from 'src/components/InputSelect';

import sharedCSS from '../../../assets/css/dmn-js-shared.css';

const OPTIONS = [ {
  label: 'Foo',
  value: 'foo'
} ];


describe('components/InputSelect', function() {

  let testContainer, vTree;

  function renderIntoDocument(vNode) {
    vTree = render(vNode, testContainer);
    return vTree;
  }

  beforeEach(function() {
    testContainer = TestContainerSupport.get(this);
  });

  afterEach(function() {
    render(null, testContainer);
  });


  it('should render', function() {

    // given
    const injector = createInjector({
      keyboard: getKeyboardMock(testContainer),
      renderer: getRendererMock(testContainer)
    });

    // when
    const renderedTree = renderIntoDocument(
      <DiContainer injector={ injector }>
        <InputSelect />
      </DiContainer>
    );

    // then
    expect(
      findRenderedDOMElementWithClass(renderedTree, 'dms-input-select')
    ).to.exist;
  });


  it('should use provided title', function() {

    // given
    const injector = createInjector({
      keyboard: getKeyboardMock(testContainer),
      renderer: getRendererMock(testContainer)
    });
    const title = 'Title';

    // when
    const renderedTree = renderIntoDocument(
      <DiContainer injector={ injector }>
        <InputSelect title={ title } />
      </DiContainer>
    );

    // then
    const element = findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

    expect(element.getAttribute('title')).to.eql(title);
  });



  it('should pass id', function() {

    // given
    const injector = createInjector({
      keyboard: getKeyboardMock(testContainer),
      renderer: getRendererMock(testContainer)
    });
    const id = `id-${(Math.random() * 1000).toFixed(0)}`;

    // when
    renderIntoDocument(
      <DiContainer injector={ injector }>
        <InputSelect id={ id } />
      </DiContainer>
    );

    // then
    const input = testContainer.querySelector('#' + id);

    expect(input).to.exist;
  });


  it('should set accessible label when provided', function() {

    // given
    const injector = createInjector({
      keyboard: getKeyboardMock(testContainer),
      renderer: getRendererMock(testContainer)
    });
    const label = 'label';

    // when
    const renderedTree = renderIntoDocument(
      <DiContainer injector={ injector }>
        <InputSelect label={ label } />
      </DiContainer>
    );

    // then
    const element = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

    expect(element.getAttribute('aria-label')).to.eql(label);
  });


  it('should set accessible label when provided (noInput)', function() {

    // given
    const injector = createInjector({
      keyboard: getKeyboardMock(testContainer),
      renderer: getRendererMock(testContainer)
    });
    const label = 'label';

    // when
    const renderedTree = renderIntoDocument(
      <DiContainer injector={ injector }>
        <InputSelect noInput label={ label } />
      </DiContainer>
    );

    // then
    const element = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

    expect(element.getAttribute('aria-label')).to.eql(label);
  });


  describe('interaction', function() {

    let injector;

    let testContainer;

    beforeEach(function() {
      testContainer = TestContainerSupport.get(this);

      injector = createInjector({
        keyboard: getKeyboardMock(testContainer),
        renderer: getRendererMock(testContainer)
      });
    });


    describe('groups', function() {

      function openWithOptions(options) {
        const renderedTree = renderIntoDocument(
          <DiContainer injector={ injector }>
            <InputSelect label="Type" options={ options } />
          </DiContainer>
        );

        triggerClick(
          findRenderedDOMElementWithClass(renderedTree, 'dms-input-select')
        );
      }

      const GROUP_1 = { id: 'group-1', name: 'Group 1' };
      const GROUP_2 = { id: 'group-2', name: 'Group 2' };


      it('should render group labels', function() {

        // when
        openWithOptions([
          { label: 'Foo', value: 'foo', group: GROUP_1 },
          { label: 'Bar', value: 'bar', group: GROUP_1 },
          { label: 'Baz', value: 'baz', group: GROUP_2 }
        ]);

        // then
        const labels = document.querySelectorAll('.dms-select-options .group-label');

        expect([ ...labels ].map(l => l.textContent)).to.eql([ 'Group 1', 'Group 2' ]);
        expect(document.querySelectorAll('.dms-select-options .option')).to.have.length(3);
      });


      it('should keep groups with same name apart', function() {

        // when
        openWithOptions([
          { label: 'Foo', value: 'foo', group: { id: 'a', name: 'Shared' } },
          { label: 'Bar', value: 'bar', group: { id: 'b', name: 'Shared' } }
        ]);

        // then
        expect(document.querySelectorAll('.dms-select-options .group-label'))
          .to.have.length(2);
      });


      it('should expose group semantics', function() {

        // when
        openWithOptions([
          { label: 'Foo', value: 'foo', group: GROUP_1 },
          { label: 'Bar', value: 'bar', group: GROUP_2 }
        ]);

        // then
        const listbox = document.querySelector('.dms-select-options [role=listbox]');

        expect(listbox.getAttribute('aria-label')).to.eql('Type');

        const groups = listbox.querySelectorAll('[role=group]');

        expect([ ...groups ].map(g => g.getAttribute('aria-label')))
          .to.eql([ 'Group 1', 'Group 2' ]);

        expect(groups[0].querySelectorAll('[role=option]')).to.have.length(1);
      });

    });


    it('should show options on input click', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
        </DiContainer>
      );

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      // when
      triggerClick(inputSelect);

      // then
      const options = findRenderedDOMElementWithClass(renderedTree, 'options');

      expect(options).to.exist;
    });


    it('should show options with correct position', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
        </DiContainer>
      );
      const container = injector.get('renderer').getContainer();
      container.style.transform = 'translate(2px)';

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      // when
      triggerClick(inputSelect);

      // then
      const options = findRenderedDOMElementWithClass(renderedTree, 'options');
      const inputSelectBounds = inputSelect.getBoundingClientRect();
      const optionsBounds = options.getBoundingClientRect();

      expect(optionsBounds.top)
        .to.be.closeTo(inputSelectBounds.height + inputSelectBounds.top, 1);
      expect(optionsBounds.left).to.be.closeTo(inputSelectBounds.left, 1);
    });


    it('should open options upwards if there is not enough space below', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
        </DiContainer>
      );
      const container = injector.get('renderer').getContainer();
      container.style.display = 'flex';
      container.style['flex-direction'] = 'column-reverse';

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      // when
      triggerClick(inputSelect);

      // then
      const options = findRenderedDOMElementWithClass(renderedTree, 'options');
      const inputSelectBounds = inputSelect.getBoundingClientRect();
      const optionsBounds = options.getBoundingClientRect();

      expect(optionsBounds.top).to.be.lessThan(inputSelectBounds.top);
      expect(optionsBounds.bottom).to.eql(inputSelectBounds.top);
      expect(optionsBounds.left).to.eql(inputSelectBounds.left);
    });


    it('should open options upwards if not all of them fit below', function() {

      // given
      // room for about one option below the input, plenty above
      const options = createOptions(8);

      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect options={ options } />
          <div style={ { height: '40px' } } />
        </DiContainer>
      );

      // move input (and spacer) to the bottom of the container
      const container = injector.get('renderer').getContainer();
      container.style.display = 'flex';
      container.style['flex-direction'] = 'column-reverse';

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      // when
      triggerClick(inputSelect);

      // then
      const portal = container.querySelector('.dms-select-options');
      const inputSelectBounds = inputSelect.getBoundingClientRect();
      const portalBounds = portal.getBoundingClientRect();

      expect(portalBounds.bottom).to.be.closeTo(inputSelectBounds.top, 1);

      // all options visible, none cut off
      expect(portal.scrollHeight).to.be.at.most(portal.clientHeight);
    });


    it('should limit options to the room available', function() {

      // given
      const options = createOptions(100);

      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect options={ options } />
        </DiContainer>
      );

      const container = injector.get('renderer').getContainer();

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      // when
      triggerClick(inputSelect);

      // then
      const portal = container.querySelector('.dms-select-options');

      expect(portal.getBoundingClientRect().bottom)
        .to.be.at.most(container.getBoundingClientRect().bottom + 1);
      expect(portal.scrollHeight).to.be.greaterThan(portal.clientHeight);
    });


    describe('styled', function() {

      // options scroll as styled by the stylesheet only
      let style;

      before(function() {
        style = document.createElement('style');
        style.textContent = sharedCSS;

        document.head.appendChild(style);
      });

      after(function() {
        style.remove();
      });


      it('should reveal active option', function() {

        // given
        const options = createOptions(100);

        const renderedTree = renderIntoDocument(
          <DiContainer injector={ injector }>
            <InputSelect options={ options } value="option-99" />
          </DiContainer>
        );

        const container = injector.get('renderer').getContainer();

        const inputSelect =
          findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

        // when
        triggerClick(inputSelect);

        // then
        const portal = container.querySelector('.dms-select-options');
        const active = portal.querySelector('.option.active');

        const portalBounds = portal.getBoundingClientRect();
        const activeBounds = active.getBoundingClientRect();

        expect(activeBounds.top).to.be.at.least(portalBounds.top - 1);
        expect(activeBounds.bottom).to.be.at.most(portalBounds.bottom + 1);
      });

    });


    it('should hide options on blur', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
          <input type="text" className="external-input" />
        </DiContainer>
      );

      const inputSelect =
        findRenderedDOMElementWithClass(renderedTree, 'dms-input-select');

      triggerClick(inputSelect);

      const options = findRenderedDOMElementWithClass(renderedTree, 'options');

      // when
      triggerFocusIn(options);

      // then
      // options still exists
      expect(
        findRenderedDOMElementWithClass(renderedTree, 'options')
      ).to.exist;

      // when
      triggerFocusIn(inputSelect);

      // when
      triggerFocusIn(
        findRenderedDOMElementWithClass(renderedTree, 'external-input')
      );

      // then
      // options is hidden
      expect(
        findRenderedDOMElementWithClass(renderedTree, 'options')
      ).not.to.exist;
    });


    it('should hide options on mousedown event outside', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
        </DiContainer>
      );

      const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

      triggerClick(input);

      // when
      triggerMouseEvent(testContainer, 'mousedown');

      // then
      const options = findRenderedDOMElementWithClass(renderedTree, 'options');

      expect(options).to.not.exist;
    });


    describe('keyboard controls', function() {

      const ARROW_DOWN_KEY = 40;
      const ARROW_UP_KEY = 38;
      const ENTER_KEY = 13;
      const ESC_KEY = 27;

      const MULTIPLE_OPTIONS = [
        {
          label: 'Foo',
          value: 'foo'
        },
        {
          label: 'Bar',
          value: 'bar'
        }
      ];


      [ true, false ].forEach(function(noInput) {

        describe('noInput = ' + noInput, function() {

          it('should hide options on ENTER', function() {

            // given
            const renderedTree = renderIntoDocument(
              <DiContainer injector={ injector }>
                <InputSelect noInput={ noInput } options={ MULTIPLE_OPTIONS } />
              </DiContainer>
            );

            const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

            triggerClick(input);

            // when
            triggerKeyEvent(input, 'keydown', ENTER_KEY);

            // then
            const options = findRenderedDOMElementWithClass(renderedTree, 'options');

            expect(options).to.not.exist;
          });


          it('should hide options on ESCAPE', function() {

            // given
            const renderedTree = renderIntoDocument(
              <DiContainer injector={ injector }>
                <InputSelect noInput={ noInput } options={ MULTIPLE_OPTIONS } />
              </DiContainer>
            );

            const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

            triggerClick(input);

            // when
            triggerKeyEvent(input, 'keydown', ESC_KEY);

            // then
            const options = findRenderedDOMElementWithClass(renderedTree, 'options');

            expect(options).to.not.exist;
          });


          it('should open options on keydown', function() {

            // given
            const renderedTree = renderIntoDocument(
              <DiContainer injector={ injector }>
                <InputSelect noInput={ noInput } options={ OPTIONS } />
              </DiContainer>
            );

            const input =
              findRenderedDOMElementWithClass(renderedTree, 'dms-input');

            // when
            triggerKeyEvent(input, 'keydown', ARROW_DOWN_KEY);

            // then
            expect(
              findRenderedDOMElementWithClass(renderedTree, 'options')
            ).to.exist;
          });


          it('should change options on keydown', function() {

            let value;

            // given
            const renderedTree = renderIntoDocument(
              <DiContainer injector={ injector }>
                <InputSelect
                  noInput={ noInput }
                  options={ MULTIPLE_OPTIONS }
                  onChange={ (_value) => value = _value } />
              </DiContainer>
            );

            const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

            triggerClick(input);

            // when
            // options open
            triggerKeyEvent(input, 'keydown', ARROW_UP_KEY);

            // when
            // select next value
            triggerKeyEvent(input, 'keydown', ARROW_DOWN_KEY);

            // then
            expect(value).to.eql('foo');

            // when
            // select previous value
            triggerKeyEvent(input, 'keydown', ARROW_UP_KEY);

            // then
            expect(value).to.eql('bar');
          });

        });

      });

    });


    it('should hide options on global ESC', function() {

      // given
      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            options={ OPTIONS } />
        </DiContainer>
      );

      const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

      triggerClick(input);

      // when
      // ESC
      triggerKeyEvent(testContainer, 'keydown', 27);

      // then
      const options = findRenderedDOMElementWithClass(renderedTree, 'options');

      expect(options).to.not.exist;
    });


    it('should notify on change - input', function() {

      // given
      const spy = sinon.spy();

      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            onChange={ spy } />
        </DiContainer>
      );

      const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

      // when
      triggerInputEvent(input, 'foo');

      // then
      expect(spy).to.have.been.called;
    });


    it('should notify on change - select', function() {

      // given
      const spy = sinon.spy();

      const renderedTree = renderIntoDocument(
        <DiContainer injector={ injector }>
          <InputSelect
            onChange={ spy }
            options={ OPTIONS } />
        </DiContainer>
      );

      const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

      triggerClick(input);

      const option = findRenderedDOMElementWithClass(renderedTree, 'option');

      // when
      triggerClick(option);

      // then
      expect(spy).to.have.been.called;
    });

  });


  describe('integration', function() {

    it('should not allow the mousedown events to propagate when selecting option',
      function() {

        // given
        const injector = createInjector({
          keyboard: getKeyboardMock(testContainer),
          renderer: getRendererMock(testContainer)
        });

        const spy = sinon.spy();
        const renderedTree = renderIntoDocument(
          <DiContainer injector={ injector } onMousedown={ spy }>
            <InputSelect
              options={ OPTIONS }
            />
          </DiContainer>
        );

        // when
        const input = findRenderedDOMElementWithClass(renderedTree, 'dms-input');

        triggerClick(input);

        const option = findRenderedDOMElementWithClass(renderedTree, 'option');

        // when
        triggerMouseEvent(option, 'mousedown');
        triggerMouseEvent(option, 'mouseup');
        triggerMouseEvent(option, 'click');

        // then
        expect(spy).to.not.have.been.called;
      }
    );
  });
});

// helpers //////////

function getKeyboardMock(testContainer) {
  let listener;

  testContainer.addEventListener('keydown', ({ keyCode }) => {
    listener && listener(keyCode);
  });

  return {
    addListener(listenerFn) {
      listener = listenerFn;
    },

    removeListener() {}
  };
}

function createOptions(count) {
  return Array.from({ length: count }, (_, index) => ({
    label: `Option ${ index }`,
    value: `option-${ index }`
  }));
}

function getRendererMock(testContainer) {
  return {
    getContainer() {
      return testContainer;
    }
  };
}