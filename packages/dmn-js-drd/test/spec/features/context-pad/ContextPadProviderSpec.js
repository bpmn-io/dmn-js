import { expect } from 'chai';
import {
  bootstrapModeler,
  getDrdJS,
  inject
} from 'test/TestHelper';

import TestContainer from 'mocha-test-container-support';

import {
  query as domQuery
} from 'min-dom';

import {
  is
} from 'dmn-js-shared/lib/util/ModelUtil';

import autoPlaceModule from 'src/features/auto-place';
import contextPadModule from 'src/features/context-pad';
import coreModule from 'src/core';
import createModule from 'diagram-js/lib/features/create';
import customRulesModule from '../../../util/custom-rules';
import modelingModule from 'src/features/modeling';

import {
  createCanvasEvent as canvasEvent
} from '../../../util/MockEvents';


describe('features - context-pad', function() {

  var testModules = [
    coreModule,
    modelingModule,
    contextPadModule,
    createModule,
    customRulesModule
  ];


  describe('remove action rules', function() {

    var diagramXML = require('../../../fixtures/dmn/input-data.dmn');

    beforeEach(bootstrapModeler(diagramXML, { modules: testModules }));


    var deleteAction;

    beforeEach(inject(function(contextPad) {

      deleteAction = function(element) {
        return padEntry(contextPad.getPad(element).html, 'delete');
      };
    }));


    it('should add delete action by default', inject(
      function(elementRegistry, contextPad) {

        // given
        var element = elementRegistry.get('dayType_id');

        // when
        contextPad.open(element);

        // then
        expect(deleteAction(element)).to.exist;
      }
    ));


    it('should include delete action when rule returns true',
      inject(function(elementRegistry, contextPad, customRules) {

        // given
        customRules.addRule('elements.delete', 1500, function() {
          return true;
        });

        var element = elementRegistry.get('dayType_id');

        // when
        contextPad.open(element);

        // then
        expect(deleteAction(element)).to.exist;
      })
    );


    it('should NOT include delete action when rule returns false',
      inject(function(elementRegistry, contextPad, customRules) {

        // given
        customRules.addRule('elements.delete', 1500, function() {
          return false;
        });

        var element = elementRegistry.get('dayType_id');

        // when
        contextPad.open(element);

        // then
        expect(deleteAction(element)).to.not.exist;
      })
    );


    it('should call rules with [ element ]', inject(
      function(elementRegistry, contextPad, customRules) {

        // given
        var element = elementRegistry.get('dayType_id');

        customRules.addRule('elements.delete', 1500, function(context) {

          // element array is actually passed
          expect(context.elements).to.eql([ element ]);

          return true;
        });

        // then
        expect(function() {
          contextPad.open(element);
        }).not.to.throw;
      }
    ));


    it('should include delete action when [ element ] is returned from rule',
      inject(function(elementRegistry, contextPad, customRules) {

        // given
        customRules.addRule('elements.delete', 1500, function(context) {
          return context.elements;
        });

        var element = elementRegistry.get('dayType_id');

        // when
        contextPad.open(element);

        // then
        expect(deleteAction(element)).to.exist;
      })
    );


    it('should NOT include delete action when [ ] is returned from rule',
      inject(function(elementRegistry, contextPad, customRules) {

        // given
        customRules.addRule('elements.delete', 1500, function() {
          return [];
        });

        var element = elementRegistry.get('dayType_id');

        // when
        contextPad.open(element);

        // then
        expect(deleteAction(element)).to.not.exist;
      })
    );


    describe('multi remove', function() {

      it('should add delete action by default', inject(
        function(elementRegistry, contextPad) {

          // given
          var shape1 = elementRegistry.get('dayType_id'),
              shape2 = elementRegistry.get('temperature_id');

          // when
          contextPad.open([ shape1, shape2 ]);

          // then
          expect(deleteAction([ shape1, shape2 ])).to.exist;
        }
      ));


      it('should NOT add delete action when rule returns false', inject(
        function(elementRegistry, contextPad, customRules) {

          // given
          customRules.addRule('elements.delete', 1500, function() {
            return false;
          });

          var shape1 = elementRegistry.get('dayType_id'),
              shape2 = elementRegistry.get('temperature_id');

          // when
          contextPad.open([ shape1, shape2 ]);

          // then
          expect(deleteAction([ shape1, shape2 ])).not.to.exist;
        }
      ));


      it('should trigger batch delete', inject(
        function(elementRegistry, contextPad, customRules) {

          // given
          var shape1 = elementRegistry.get('dayType_id'),
              shape2 = elementRegistry.get('temperature_id');

          contextPad.open([ shape1, shape2 ]);

          // when
          contextPad.trigger('click', padEvent('delete'));

          // then
          expect(elementRegistry.get('dayType_id')).not.to.exist;
          expect(elementRegistry.get('temperature_id')).not.to.exist;
        }
      ));

    });
  });


  describe('available entries', function() {

    var diagramXML = require('./ContextPad.dmn');

    beforeEach(bootstrapModeler(diagramXML, { modules: testModules }));

    function expectContextPadEntries(elementOrId, expectedEntries) {

      getDrdJS().invoke(function(elementRegistry, contextPad) {

        var element = (
          typeof elementOrId === 'string' ?
            elementRegistry.get(elementOrId) :
            elementOrId
        );

        contextPad.open(element, true);

        var entries = contextPad._current.entries;

        expect(Object.keys(entries)).to.have.length(Object.keys(expectedEntries).length);

        expectedEntries.forEach(function(name) {

          if (name.charAt(0) === '!') {
            name = name.substring(1);

            expect(entries).not.to.have.property(name);
          } else {
            expect(entries).to.have.property(name);
          }
        });
      });
    }


    it('should provide entries for Decision', inject(function() {

      expectContextPadEntries('guestCount', [
        'append.business-knowledge-model',
        'append.decision',
        'append.input-data',
        'append.knowledge-source',
        'append.text-annotation',
        'connect',
        'delete',
        'replace'
      ]);
    }));


    it('should provide entries for InputData', inject(function() {

      expectContextPadEntries('dayType_id', [
        'append.text-annotation',
        'connect',
        'delete'
      ]);
    }));


    it('should provide entries for KnowledgeSource', inject(function() {

      expectContextPadEntries('host_ks', [
        'append.input-data',
        'append.knowledge-source',
        'append.text-annotation',
        'connect',
        'delete'
      ]);
    }));


    it('should provide entries for BusinessKnowledgeModel', inject(function() {

      expectContextPadEntries('elMenu', [
        'append.business-knowledge-model',
        'append.knowledge-source',
        'append.text-annotation',
        'connect',
        'delete',
        'replace'
      ]);
    }));


    it('should provide entries for TextAnnotation', inject(function() {

      expectContextPadEntries('TextAnnotation_1t4zaz9', [
        'connect',
        'delete'
      ]);
    }));

  });


  describe('replace', function() {

    var diagramXML = require('./ContextPad.dmn');

    beforeEach(bootstrapModeler(diagramXML, { modules: testModules }));

    var container;

    beforeEach(function() {
      container = TestContainer.get(this);
    });

    it('should show popup menu in the correct position', inject(
      function(elementRegistry, contextPad) {

        // given
        var element = elementRegistry.get('guestCount'),
            padding = 5,
            replaceMenuRect,
            padMenuRect;

        contextPad.open(element);
        padMenuRect = contextPad.getPad(element).html.getBoundingClientRect();

        // mock event
        var event = {
          target: padEntry(container, 'replace'),
          preventDefault: function() {}
        };

        // when
        contextPad.trigger('click', event);
        replaceMenuRect = domQuery('.dmn-replace', container).getBoundingClientRect();

        // then
        expect(replaceMenuRect.left).to.be.at.most(padMenuRect.left);
        expect(replaceMenuRect.top).to.be.at.most(padMenuRect.bottom + padding);
      }
    ));


    it('should not include control if replacement is disallowed',
      inject(function(elementRegistry, contextPad, customRules) {

        // given
        var element = elementRegistry.get('guestCount');

        // disallow replacement
        customRules.addRule('shape.replace', function(context) {
          return !is(context.element, 'dmn:Decision');
        });

        // when
        contextPad.open(element);

        var padNode = contextPad.getPad(element).html;

        // then
        expect(padEntry(padNode, 'replace')).not.to.exist;
      }));

  });


  describe('append', function() {

    var diagramXML = require('./ContextPad.dmn');

    beforeEach(bootstrapModeler(diagramXML, { modules: testModules }));


    it('should append decision', inject(function(dragging, contextPad, elementRegistry) {

      // given
      var decision = elementRegistry.get('guestCount');

      var incomingLength = decision.incoming.length;

      // when
      contextPad.open(decision);

      contextPad.trigger('dragstart', padEvent('append.decision'));

      dragging.move(canvasEvent({ x: decision.x, y: decision.y }));
      dragging.hover({ element: decision.parent });
      dragging.move(canvasEvent({ x: decision.x - 100, y: decision.y - 90 }));
      dragging.end();

      // then
      expect(decision.incoming).to.have.length(incomingLength + 1);
    }));

  });


  describe('auto place', function() {

    var diagramXML = require('./ContextPad.dmn');

    beforeEach(bootstrapModeler(diagramXML, {
      modules: testModules.concat(autoPlaceModule)
    }));


    it('should trigger', inject(function(elementRegistry, contextPad) {

      // given
      var decision = elementRegistry.get('guestCount');

      contextPad.open(decision);

      // mock event
      var event = padEvent('append.decision');

      // when
      contextPad.trigger('click', event);

      // then
      expect(decision.outgoing).to.have.length(1);
    }));

  });


  describe('disabled auto-place', function() {

    var diagramXML = require('./ContextPad.dmn');

    beforeEach(bootstrapModeler(diagramXML, {
      modules: testModules.concat(autoPlaceModule),
      contextPad: {
        autoPlace: false
      }
    }));

    var container;

    beforeEach(function() {
      container = TestContainer.get(this);
    });


    it('should default to drag start', inject(
      function(elementRegistry, contextPad, dragging) {

        // given
        var decision = elementRegistry.get('guestCount');

        contextPad.open(decision);

        // mock event
        var event = {
          clientX: 100,
          clientY: 100,
          target: padEntry(container, 'append.decision'),
          preventDefault: function() {}
        };

        // when
        contextPad.trigger('click', event);

        // then
        expect(dragging.context()).to.exist;
      }
    ));

  });


  describe('decision service', function() {

    var diagramXML = require('../../../fixtures/dmn/decision-service.dmn');

    beforeEach(bootstrapModeler(diagramXML, {
      modules: testModules.concat(autoPlaceModule)
    }));


    [
      [ 'append.decision', 'dmn:Decision' ],
      [ 'append.business-knowledge-model', 'dmn:BusinessKnowledgeModel' ]
    ].forEach(function(entry) {

      var action = entry[0],
          type = entry[1];

      it('should auto place <' + action + '> requiring the service', inject(
        function(contextPad, elementRegistry) {

          // given
          var decisionService = elementRegistry.get('DecisionService');

          contextPad.open(decisionService);

          // when
          contextPad.trigger('click', padEvent(action));

          // then
          expect(decisionService.outgoing).to.have.length(1);
          expect(decisionService.outgoing[0].type).to.equal('dmn:KnowledgeRequirement');
          expect(decisionService.outgoing[0].target.type).to.equal(type);
        }
      ));


      it('should drag <' + action + '> requiring the service', inject(
        function(contextPad, dragging, elementRegistry) {

          // given
          var decisionService = elementRegistry.get('DecisionService');

          contextPad.open(decisionService);

          // when
          contextPad.trigger('dragstart', padEvent(action));

          dragging.move(canvasEvent({ x: 900, y: 300 }));
          dragging.hover({ element: decisionService.parent });
          dragging.move(canvasEvent({ x: 920, y: 320 }));
          dragging.end();

          // then
          expect(decisionService.outgoing).to.have.length(1);
          expect(decisionService.outgoing[0].target.type).to.equal(type);
        }
      ));

    });


    it('should NOT connect decision dropped into the service', inject(
      function(contextPad, dragging, elementRegistry) {

        // given
        var decisionService = elementRegistry.get('DecisionService');

        contextPad.open(decisionService);

        // when
        contextPad.trigger('dragstart', padEvent('append.decision'));

        dragging.move(canvasEvent({ x: 600, y: 500 }));
        dragging.hover({ element: decisionService });
        dragging.move(canvasEvent({ x: 620, y: 520 }));
        dragging.end();

        // then
        var decision = decisionService.children.find(function(child) {
          return child.type === 'dmn:Decision' &&
            ![ 'OutputDecision', 'EncapsulatedDecision' ].includes(child.id);
        });

        expect(decision).to.exist;
        expect(decision.incoming).to.be.empty;
        expect(decisionService.outgoing).to.be.empty;
      }
    ));

  });

});


function padEntry(element, name) {
  return domQuery('[data-action="' + name + '"]', element);
}

function padEvent(entry) {

  return getDrdJS().invoke(function(canvas) {

    var target = padEntry(canvas.getContainer(), entry);

    return {
      target: target,
      preventDefault: function() {},
      clientX: 100,
      clientY: 100
    };
  });
}