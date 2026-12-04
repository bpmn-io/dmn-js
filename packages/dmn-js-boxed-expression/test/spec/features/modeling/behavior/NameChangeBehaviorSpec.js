import { expect } from 'chai';
import { bootstrapModeler, inject } from 'test/helper';

import simpleStringEditXML from '../../../literal-expression.dmn';
import noVariableXML from '../../../no-variable.dmn';
import boxedContextXML from '../../boxed-context/boxed-context.dmn';

import CoreModule from 'src/core';
import Modeling from 'src/features/modeling';


describe('NameChangeBehavior', function() {

  describe('with existing variable', function() {

    beforeEach(bootstrapModeler(simpleStringEditXML, {
      modules: [
        CoreModule,
        Modeling
      ],
    }));


    it('should update variable name when element name is changed', inject(
      function(modeling, viewer) {

        // given
        const decision = viewer.getRootElement();

        // when
        modeling.updateProperties(decision, { name: 'foo' });

        // then
        const variable = decision.get('variable');

        expect(variable.get('name')).to.equal('foo');
      }
    ));


    it('should update element name when variable name is changed', inject(
      function(modeling, viewer) {

        // given
        const decision = viewer.getRootElement();
        const variable = decision.get('variable');

        // when
        modeling.updateProperties(variable, { name: 'foo' });

        // then
        expect(decision.get('name')).to.equal('foo');
      }
    ));
  });


  describe('without variable', function() {

    beforeEach(bootstrapModeler(noVariableXML, {
      modules: [
        CoreModule,
        Modeling
      ],
    }));


    it('should NOT create variable if missing', inject(
      function(modeling, viewer) {

        // given
        const decision = viewer.getRootElement();

        // when
        modeling.updateProperties(decision, { name: 'foo' });

        // then
        const variable = decision.get('variable');

        expect(variable).not.to.exist;
      }
    ));
  });


  describe('context entry', function() {

    beforeEach(bootstrapModeler(boxedContextXML, {
      modules: [
        CoreModule,
        Modeling
      ],
    }));


    it('should NOT add name to entry when variable name is changed', inject(
      function(modeling, viewer) {

        // given
        const context = viewer.getRootElement().get('decisionLogic');
        const entry = context.get('contextEntry')[0];

        // when
        modeling.updateProperties(entry.get('variable'), { name: 'foo' });

        // then
        expect(entry.get('variable').get('name')).to.equal('foo');
        expect(entry.get('name')).not.to.exist;
      }
    ));
  });
});
