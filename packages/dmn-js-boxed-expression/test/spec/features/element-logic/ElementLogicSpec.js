import { expect } from 'chai';

import { bootstrapModeler, bootstrapViewer, inject } from 'test/helper';

import { triggerChangeEvent } from 'dmn-js-shared/test/util/EventUtil';

import literalExpressionXML from '../../literal-expression.dmn';
import noLogicXML from './no-logic.dmn';
import noLogicBkmXML from './no-logic-bkm.dmn';
import unsupportedLogicXML from './unsupported-logic.dmn';


describe('ElementLogic', function() {

  describe('viewer', function() {

    describe('#getLogic', function() {

      beforeEach(bootstrapViewer(literalExpressionXML));


      it('should return logic of viewed element', inject(function(viewer, elementLogic) {

        // when
        const logic = elementLogic.getLogic();

        // then
        expect(logic).to.equal(viewer.getRootElement().get('decisionLogic'));
      }));

    });


    describe('element without logic', function() {

      beforeEach(bootstrapViewer(noLogicXML));


      it('should render nothing', inject(function(renderer) {

        // when
        const container = renderer.getContainer();

        // then
        expect(getSelector(container)).not.to.exist;
        expect(getUnsupported(container)).not.to.exist;
      }));

    });


    describe('unsupported logic', function() {

      beforeEach(bootstrapViewer(unsupportedLogicXML));


      it('should render message', inject(function(renderer) {

        // when
        const unsupported = getUnsupported(renderer.getContainer());

        // then
        expect(unsupported).to.exist;
        expect(unsupported.textContent).to.eql(
          'Expression of type dmn:List is not supported.'
        );
      }));

    });

  });


  describe('editor', function() {

    describe('#setLogic', function() {

      beforeEach(bootstrapModeler(noLogicXML));


      it('should set logic', inject(function(viewer, elementLogic, dmnFactory) {

        // given
        const decision = viewer.getRootElement();
        const literalExpression = dmnFactory.create('dmn:LiteralExpression');

        // when
        elementLogic.setLogic(decision, literalExpression);

        // then
        expect(decision.get('decisionLogic')).to.equal(literalExpression);
        expect(literalExpression.$parent).to.equal(decision);
      }));


      it('should undo', inject(function(viewer, elementLogic, dmnFactory, commandStack) {

        // given
        const decision = viewer.getRootElement();

        elementLogic.setLogic(decision, dmnFactory.create('dmn:LiteralExpression'));

        // when
        commandStack.undo();

        // then
        expect(decision.get('decisionLogic')).not.to.exist;
      }));


      it('should throw on element without logic', inject(function(elementLogic, dmnFactory) {

        // given
        const inputData = dmnFactory.create('dmn:InputData');

        // when / then
        expect(() => {
          elementLogic.setLogic(inputData, dmnFactory.create('dmn:LiteralExpression'));
        }).to.throw('cannot set logic on <dmn:InputData>');
      }));

    });


    describe('#setLogic - business knowledge model', function() {

      beforeEach(bootstrapModeler(noLogicBkmXML));


      it('should implement with function definition', inject(
        function(viewer, elementLogic, dmnFactory) {

          // given
          const bkm = viewer.getRootElement();
          const context = dmnFactory.create('dmn:Context');

          // when
          elementLogic.setLogic(bkm, context);

          // then
          const functionDefinition = bkm.get('encapsulatedLogic');

          expect(functionDefinition.$type).to.eql('dmn:FunctionDefinition');
          expect(functionDefinition.$parent).to.equal(bkm);
          expect(functionDefinition.get('body')).to.equal(context);
          expect(context.$parent).to.equal(functionDefinition);
        }
      ));


      it('should start context body with entry', inject(
        function(viewer, elementLogic, dmnFactory, boxedContext) {

          // given
          const bkm = viewer.getRootElement();

          // when
          elementLogic.setLogic(bkm, dmnFactory.create('dmn:Context'));

          // then
          const body = bkm.get('encapsulatedLogic').get('body');

          expect(boxedContext.getEntries(body)).to.have.lengthOf(1);
        }
      ));


      it('should keep function definition', inject(
        function(viewer, elementLogic, dmnFactory) {

          // given
          const bkm = viewer.getRootElement();
          const functionDefinition = dmnFactory.create('dmn:FunctionDefinition');

          // when
          elementLogic.setLogic(bkm, functionDefinition);

          // then
          expect(bkm.get('encapsulatedLogic')).to.equal(functionDefinition);
        }
      ));


      it('should undo', inject(function(viewer, elementLogic, dmnFactory, commandStack) {

        // given
        const bkm = viewer.getRootElement();

        elementLogic.setLogic(bkm, dmnFactory.create('dmn:Context'));

        // when
        commandStack.undo();

        // then
        expect(bkm.get('encapsulatedLogic')).not.to.exist;
      }));

    });


    describe('selector', function() {

      beforeEach(bootstrapModeler(noLogicXML));


      it('should offer expression types', inject(function(renderer) {

        // when
        const select = getSelect(renderer.getContainer());

        // then
        expect(Array.from(select.options, option => option.value)).to.eql([
          '',
          'dmn:LiteralExpression',
          'dmn:Context',
          'dmn:FunctionDefinition'
        ]);
      }));


      it('should implement element with chosen type', inject(function(viewer, renderer) {

        // when
        triggerChangeEvent(getSelect(renderer.getContainer()), 'dmn:LiteralExpression');

        // then
        const container = renderer.getContainer();

        expect(viewer.getRootElement().get('decisionLogic').$type).to.eql('dmn:LiteralExpression');
        expect(getSelector(container)).not.to.exist;
        expect(container.querySelector('.literal-expression')).to.exist;
      }));


      it('should show again on undo', inject(function(renderer, commandStack) {

        // given
        triggerChangeEvent(getSelect(renderer.getContainer()), 'dmn:LiteralExpression');

        // when
        commandStack.undo();

        // then
        expect(getSelector(renderer.getContainer())).to.exist;
      }));

    });

  });

});


// helpers //////////////////////

function getSelector(container) {
  return container.querySelector('.dmn-boxed-expression-element-logic-selector');
}

function getSelect(container) {
  return getSelector(container).querySelector('select');
}

function getUnsupported(container) {
  return container.querySelector('.dmn-boxed-expression-unsupported');
}
