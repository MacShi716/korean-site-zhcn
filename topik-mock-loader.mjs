import { mountTopikMock, unmountTopikMock } from "./topik-mock-client.mjs";

globalThis.__topikMock = {
  mount: mountTopikMock,
  unmount: unmountTopikMock,
};