import * as sinon from 'sinon';
import { expect } from 'chai';

import TestContainerSupport from 'mocha-test-container-support';

import { render } from 'inferno';

import { query as domQuery } from 'min-dom';

import DiContainer from './DiContainer';

import { createInjector } from 'test/util/InjectorUtil';
import { triggerInputEvent } from 'test/util/EventUtil';

import TypeRefEditor from 'src/components/TypeRefEditor';


describe('components/TypeRefEditor', function() {

  let testContainer, injector;

  beforeEach(function() {
    testContainer = TestContainerSupport.get(this);

    injector = createInjector({
      dataTypes: {
        getAll: () => [
          { name: 'string', label: 'string' },
          { name: 'number', label: 'number' }
        ]
      },
      keyboard: {
        addListener() {},
        removeListener() {}
      },
      renderer: {
        getContainer: () => testContainer
      },
      translate: text => text
    });
  });

  afterEach(function() {
    render(null, testContainer);
  });


  it('should render type', function() {

    // when
    render(
      <DiContainer injector={ injector }>
        <TypeRefEditor value="number" />
      </DiContainer>,
      testContainer
    );

    // then
    const input = domQuery('.type-ref-edit-select input', testContainer);

    expect(domQuery('.dms-label', testContainer).textContent).to.eql('Type:');
    expect(input.value).to.eql('number');
  });


  it('should notify on change', function() {

    // given
    const onChange = sinon.spy();

    render(
      <DiContainer injector={ injector }>
        <TypeRefEditor value="number" onChange={ onChange } />
      </DiContainer>,
      testContainer
    );

    // when
    triggerInputEvent(domQuery('.type-ref-edit-select input', testContainer), 'string');

    // then
    expect(onChange).to.have.been.calledWith('string');
  });

});
