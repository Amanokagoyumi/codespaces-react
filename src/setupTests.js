// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

if (typeof window !== 'undefined') window.scrollTo = () => {}; // jsdom では使えない

// jsdom にないため、materia-ui が開け閉めの動きに使うものを補う
if (typeof Element !== 'undefined') {
  HTMLImageElement.prototype.decode ??= async () => {};
  Element.prototype.getAnimations ??= () => [];
  globalThis.CSS ??= {};
  CSS.supports ??= () => false;
  globalThis.ResizeObserver ??= class {
    observe() {}

    unobserve() {}

    disconnect() {}
  };
}
