import { expect } from 'chai';
import { bootstrapModeler, inject } from 'test/helper';

import {
  triggerInputSelectChange,
  triggerMouseEvent
} from 'dmn-js-shared/test/util/EventUtil';

import { query as domQuery } from 'min-dom';

function clearTypeRef(inputSelect) {
  const input = inputSelect.querySelector('input');

  input.value = '';
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

import TestContainer from 'mocha-test-container-support';

import typeRefXML from './TypeRef.dmn';

import CoreModule from 'src/core';
import DecisionTableHeadModule from 'src/features/decision-table-head';
import DecisionTableHeadEditorModule from 'src/features/decision-table-head/editor';
import ModelingModule from 'src/features/modeling';
import TypeRefModule from 'src/features/type-ref';
import KeyboardModule from 'src/features/keyboard';


describe('features/type-ref', function() {

  beforeEach(bootstrapModeler(typeRefXML, {
    modules: [
      CoreModule,
      DecisionTableHeadModule,
      DecisionTableHeadEditorModule,
      ModelingModule,
      TypeRefModule,
      KeyboardModule
    ]
  }));

  let testContainer;

  beforeEach(function() {
    testContainer = TestContainer.get(this);
  });


  it('should edit type ref', inject(function(elementRegistry) {

    // given
    const cell = domQuery('.input-label', testContainer);

    triggerMouseEvent(cell, 'dblclick');

    const input = domQuery('.type-ref-edit-select', testContainer);

    // when
    triggerInputSelectChange(input, 'boolean', testContainer);

    // then
    expect(
      elementRegistry.get('input1').businessObject.inputExpression.typeRef
    ).to.equal('boolean');
  }));


  it('should remove type ref of input when cleared', inject(function(elementRegistry) {

    // given
    const cell = domQuery('.input-label', testContainer);

    triggerMouseEvent(cell, 'dblclick');

    const input = domQuery('.type-ref-edit-select', testContainer);

    // when
    clearTypeRef(input);

    // then
    expect(
      elementRegistry.get('input1').businessObject.inputExpression.get('typeRef')
    ).to.be.undefined;
  }));


  it('should remove type ref of output when cleared', inject(function(elementRegistry) {

    // given
    const cell = domQuery('th[data-col-id="output2"] .output-label', testContainer);

    triggerMouseEvent(cell, 'dblclick');

    const input = domQuery('.type-ref-edit-select', testContainer);

    // when
    clearTypeRef(input);

    // then
    expect(
      elementRegistry.get('output2').businessObject.get('typeRef')
    ).to.be.undefined;
  }));

});
