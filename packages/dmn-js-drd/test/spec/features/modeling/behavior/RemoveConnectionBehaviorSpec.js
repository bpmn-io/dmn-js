import { expect } from 'chai';

import {
  bootstrapModeler,
  inject
} from 'test/helper';

import CoreModule from 'src/core';
import ModelingModule from 'src/features/modeling';

import diagramXML from 'test/fixtures/dmn/decision-service.dmn';


describe('features/modeling - remove connection', function() {

  beforeEach(bootstrapModeler(diagramXML, {
    modules: [
      CoreModule,
      ModelingModule
    ]
  }));

  let decisionService, decision, connection;

  beforeEach(inject(function(canvas, elementRegistry, modeling) {
    decisionService = elementRegistry.get('DecisionService');

    decision = modeling.appendShape(
      decisionService,
      { type: 'dmn:Decision' },
      { x: 900, y: 500 },
      canvas.getRootElement()
    );

    connection = decisionService.outgoing[0];
  }));


  it('should remove requirement to decision service', inject(function(modeling) {

    // assume
    expect(connection.type).to.equal('dmn:KnowledgeRequirement');

    // when
    modeling.moveElements([ decision ], { x: -260, y: 0 }, decisionService);

    // then
    expect(decision.parent).to.equal(decisionService);
    expect(decisionService.outgoing).to.be.empty;
    expect(decision.incoming).to.be.empty;
    expect(decision.businessObject.knowledgeRequirement).to.be.empty;
  }));


  it('should undo', inject(function(commandStack, modeling) {

    // given
    modeling.moveElements([ decision ], { x: -260, y: 0 }, decisionService);

    // when
    commandStack.undo();

    // then
    expect(decisionService.outgoing).to.eql([ connection ]);
    expect(decision.businessObject.knowledgeRequirement).to.have.length(1);
  }));


  it('should redo', inject(function(commandStack, modeling) {

    // given
    modeling.moveElements([ decision ], { x: -260, y: 0 }, decisionService);

    commandStack.undo();

    // when
    commandStack.redo();

    // then
    expect(decisionService.outgoing).to.be.empty;
    expect(decision.businessObject.knowledgeRequirement).to.be.empty;
  }));


  it('should keep requirement when moved outside', inject(function(canvas, modeling) {

    // when
    modeling.moveElements([ decision ], { x: 50, y: 0 }, canvas.getRootElement());

    // then
    expect(decisionService.outgoing).to.eql([ connection ]);
  }));

});
