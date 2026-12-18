/**
 * @jest-environment jsdom
 */

import { COMPONENTS } from '../../utils/componentRegistry';

describe('componentRegistry', () => {
  const expectedKeys = [
    'react-islands-demo/components/react/network-dashboard',
    'react-islands-demo/components/react/product-favorite',
    'react-islands-demo/components/react/product-hero',
    'react-islands-demo/components/react/product-list',
    'react-islands-demo/components/react/profile-card',
  ];

  test('registers every React component by AEM resourceType', () => {
    expect(Object.keys(COMPONENTS).sort()).toEqual(expectedKeys.sort());
  });

  test('every entry is a React.lazy component', () => {
    Object.values(COMPONENTS).forEach((Component) => {
      expect(Component.$$typeof).toBe(Symbol.for('react.lazy'));
    });
  });

  test('returns undefined for unknown resourceTypes', () => {
    expect(COMPONENTS['react-islands-demo/components/react/unknown']).toBeUndefined();
  });
});
