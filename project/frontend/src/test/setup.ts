import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";
Object.assign(globalThis, { TextEncoder, TextDecoder });
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};
globalThis.structuredClone = (value) => JSON.parse(JSON.stringify(value));
window.confirm = jest.fn(() => true);
window.print = jest.fn();
URL.createObjectURL = jest.fn(() => "blob:test");
URL.revokeObjectURL = jest.fn();
